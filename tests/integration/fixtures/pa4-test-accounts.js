import crypto from 'node:crypto';
import { bcrypt } from '../../../src/server/tests/helpers/integration-env.js';

export const FIXTURE_NAME = 'pa4-test-accounts';

// Synthetic test-only password; override via PA4_TEST_PASSWORD in CI if needed.
export function getPa4TestPassword() {
  return process.env.PA4_TEST_PASSWORD || process.env.DEMO_PASSWORD || 'Pa4TestAccount!2026';
}

function deterministicUuid(key) {
  const h = crypto.createHash('sha256').update(`UniLib-PA4-${key}`).digest('hex');
  const version = '4' + h.slice(13, 16);
  const variant = ((parseInt(h[16], 16) & 3) | 8).toString(16) + h.slice(17, 20);
  return [h.slice(0, 8), h.slice(8, 12), version, variant, h.slice(20, 32)].join('-');
}

export const PA4_TEST_ACCOUNTS = [
  {
    username: 'reader01',
    email: 'reader01@unilib.test.invalid',
    fullName: 'PA4 Test Reader 01',
    role: 'Reader',
    isActive: true,
  },
  {
    username: 'reader02',
    email: 'reader02@unilib.test.invalid',
    fullName: 'PA4 Test Reader 02',
    role: 'Reader',
    isActive: true,
  },
  {
    username: 'reader03',
    email: 'reader03@unilib.test.invalid',
    fullName: 'PA4 Test Reader 03',
    role: 'Reader',
    isActive: true,
  },
  {
    username: 'reader04',
    email: 'reader04@unilib.test.invalid',
    fullName: 'PA4 Test Reader 04',
    role: 'Reader',
    isActive: true,
  },
  {
    username: 'reader05',
    email: 'reader05@unilib.test.invalid',
    fullName: 'PA4 Test Reader 05',
    role: 'Reader',
    isActive: true,
  },
  {
    username: 'librarian01',
    email: 'librarian01@unilib.test.invalid',
    fullName: 'PA4 Test Librarian 01',
    role: 'Librarian',
    isActive: true,
  },
  {
    username: 'admin01',
    email: 'admin01@unilib.test.invalid',
    fullName: 'PA4 Test Admin 01',
    role: 'Administrator',
    isActive: true,
  },
];

export async function seedPa4TestAccounts(prisma) {
  const password = getPa4TestPassword();
  const passwordHash = await bcrypt.hash(password, 10);

  const accounts = [];
  const byUsername = {};

  for (const spec of PA4_TEST_ACCOUNTS) {
    const id = deterministicUuid(spec.username);
    const user = await prisma.user.upsert({
      where: { id },
      update: {
        username: spec.username,
        email: spec.email,
        fullName: spec.fullName,
        role: spec.role,
        isActive: spec.isActive,
        passwordHash,
      },
      create: {
        id,
        username: spec.username,
        email: spec.email,
        fullName: spec.fullName,
        role: spec.role,
        isActive: spec.isActive,
        passwordHash,
      },
      select: {
        id: true,
        username: true,
        email: true,
        fullName: true,
        role: true,
        isActive: true,
      },
    });
    accounts.push(user);
    byUsername[user.username] = user;
  }

  return {
    fixtureName: FIXTURE_NAME,
    password,
    accounts,
    byUsername,
  };
}
