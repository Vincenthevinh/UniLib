import bcrypt from 'bcryptjs';
import { prisma } from '../../../db.js';
import { AppError } from '../../middlewares/errorHandler.js';

const ALLOWED_ROLES = ['Reader', 'Librarian', 'Administrator'];
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function normalizeRole(role) {
  if (!role || typeof role !== 'string') return null;
  const match = ALLOWED_ROLES.find((r) => r.toLowerCase() === role.trim().toLowerCase());
  return match || null;
}

function invalid(message) {
  throw new AppError(message, 400, 'VALIDATION_ERROR');
}

function positiveInteger(value, fallback, maximum, name) {
  if (value === undefined) return fallback;
  if (typeof value !== 'string' || !/^\d+$/.test(value) || !Number.isSafeInteger(Number(value)) ||
      Number(value) < 1 || Number(value) > maximum) invalid(name + ' is out of range');
  return Number(value);
}

function validateEmail(email) {
  if (typeof email !== 'string' || email.trim().length > 255 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) invalid('A valid email address is required');
  return email.trim().toLowerCase();
}

function validateName(fullName) {
  if (typeof fullName !== 'string' || !fullName.trim() || fullName.trim().length > 160) invalid('Full name is required (max 160 characters)');
  return fullName.trim();
}

function validatePassword(password) {
  if (typeof password !== 'string' || password.length < 6 || Buffer.byteLength(password, 'utf8') > 72) {
    invalid('Password must be at least 6 characters and at most 72 UTF-8 bytes');
  }
}

export const usersService = {
  /**
   * List users with pagination and search filtering.
   * Access restricted to Administrator role.
   */
  async listUsers(query = {}) {
    const page = positiveInteger(query.page, 1, 1000000, 'page');
    const limit = positiveInteger(query.pageSize ?? query.limit, 10, 100, 'pageSize');
    const skip = (page - 1) * limit;

    const where = {};

    if (query.role !== undefined && query.role !== '') {
      const normalized = normalizeRole(query.role);
      if (!normalized) invalid('Invalid role filter');
      where.role = normalized;
    }

    if (query.isActive !== undefined && query.isActive !== '') {
      if (!['true', 'false'].includes(query.isActive)) invalid('isActive must be true or false');
      where.isActive = query.isActive === 'true';
    }

    const rawSearch = query.search ?? query.q;
    if (rawSearch !== undefined && (typeof rawSearch !== 'string' || rawSearch.length > 255)) invalid('Invalid search filter');
    if (rawSearch && typeof rawSearch === 'string' && rawSearch.trim()) {
      const search = rawSearch.trim();
      where.OR = [
        { username: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { fullName: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [total, users] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
        select: {
          id: true,
          username: true,
          email: true,
          fullName: true,
          role: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
    ]);

    const totalPages = Math.ceil(total / limit) || 1;

    return {
      items: users,
      pagination: {
        page,
        limit,
        pageSize: limit,
        total,
        totalPages,
      },
    };
  },

  /**
   * Create a new user account.
   * Hashes password using bcrypt with salt >= 10.
   * Access restricted to Administrator role.
   */
  async createUser(data) {
    const { username, email, fullName, password, role, isActive } = data;

    if (!username || typeof username !== 'string' || !username.trim()) {
      throw new AppError('Username is required', 400, 'VALIDATION_ERROR');
    }
    if (username.trim().length < 3 || username.trim().length > 80) {
      throw new AppError('Username must be between 3 and 80 characters', 400, 'VALIDATION_ERROR');
    }

    const normalizedEmail = validateEmail(email);
    const normalizedName = validateName(fullName);
    validatePassword(password);
    if (isActive !== undefined && typeof isActive !== 'boolean') invalid('isActive must be boolean');

    const normalizedRole = normalizeRole(role);
    if (!normalizedRole) {
      throw new AppError(
        `Invalid role. Allowed roles: ${ALLOWED_ROLES.join(', ')}`,
        400,
        'VALIDATION_ERROR'
      );
    }

    // Check unique constraints (username and email)
    const existing = await prisma.user.findFirst({
      where: {
        OR: [
          { username: username.trim() },
          { email: normalizedEmail },
        ],
      },
    });

    if (existing) {
      throw new AppError(
        'A user with this username or email already exists',
        409,
        'DUPLICATE_RESOURCE'
      );
    }

    // NFR-03: bcrypt hashing with salt rounds >= 10
    const passwordHash = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
      data: {
        username: username.trim(),
        email: normalizedEmail,
        fullName: normalizedName,
        passwordHash,
        role: normalizedRole,
        isActive: isActive ?? true,
      },
      select: {
        id: true,
        username: true,
        email: true,
        fullName: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return newUser;
  },

  /**
   * Retrieve a user by UUID.
   * Access restricted to Administrator role.
   */
  async getUserById(id) {
    if (!id || !UUID_REGEX.test(id)) {
      throw new AppError('Valid UUID is required', 400, 'VALIDATION_ERROR');
    }

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        username: true,
        email: true,
        fullName: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new AppError(`User with id '${id}' not found`, 404, 'NOT_FOUND');
    }

    return user;
  },

  /**
   * Update user details (specifically role and isActive as required by F01-04).
   * Access restricted to Administrator role.
   */
  async updateUser(id, data) {
    if (!id || !UUID_REGEX.test(id)) {
      throw new AppError('Valid UUID is required', 400, 'VALIDATION_ERROR');
    }

    const existingUser = await prisma.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      throw new AppError(`User with id '${id}' not found`, 404, 'NOT_FOUND');
    }

    const updateData = {};

    if (data.role !== undefined) {
      const normalizedRole = normalizeRole(data.role);
      if (!normalizedRole) {
        throw new AppError(
          `Invalid role. Allowed roles: ${ALLOWED_ROLES.join(', ')}`,
          400,
          'VALIDATION_ERROR'
        );
      }
      updateData.role = normalizedRole;
    }

    if (data.isActive !== undefined) {
      if (typeof data.isActive !== 'boolean') invalid('isActive must be boolean');
      updateData.isActive = data.isActive;
    } else if (data.status !== undefined) {
      if (!['ACTIVE', 'INACTIVE'].includes(String(data.status).toUpperCase())) {
        throw new AppError("Status must be either 'ACTIVE' or 'INACTIVE'", 400, 'VALIDATION_ERROR');
      }
      updateData.isActive = String(data.status).toUpperCase() === 'ACTIVE';
    }

    if (data.fullName !== undefined) updateData.fullName = validateName(data.fullName);
    if (data.email !== undefined) updateData.email = validateEmail(data.email);
    if (data.password !== undefined) {
      validatePassword(data.password);
      updateData.passwordHash = await bcrypt.hash(data.password, 10);
    }

    if (Object.keys(updateData).length === 0) {
      throw new AppError('At least one valid field to update is required', 400, 'VALIDATION_ERROR');
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        username: true,
        email: true,
        fullName: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return updatedUser;
  },

  /**
   * Update active status endpoint helper
   */
  async updateStatus(id, { status, isActive }) {
    return this.updateUser(id, { status, isActive });
  },

  /**
   * Update role endpoint helper (Admin only)
   */
  async updateRole(id, { role }) {
    if (!role) {
      throw new AppError('Role is required', 400, 'VALIDATION_ERROR');
    }
    return this.updateUser(id, { role });
  },
};

export default usersService;
