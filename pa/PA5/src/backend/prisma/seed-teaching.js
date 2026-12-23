import 'dotenv/config';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

export const TEACHING_ACCOUNTS = Object.freeze([
  {
    username: 'lecturer_admin',
    email: 'lecturer.admin@unilib.edu.invalid',
    role: 'Administrator',
    fullName: 'Teaching Staff Admin',
  },
  {
    username: 'lecturer_librarian',
    email: 'lecturer.librarian@unilib.edu.invalid',
    role: 'Librarian',
    fullName: 'Teaching Staff Librarian',
  },
  {
    username: 'lecturer_reader',
    email: 'lecturer.reader@unilib.edu.invalid',
    role: 'Reader',
    fullName: 'Teaching Staff Reader',
  },
]);

function deterministicUserId(index) {
  const hash = crypto
    .createHash('sha256')
    .update(`UniLib-Teaching-user-${index}`)
    .digest('hex');
  const version = `4${hash.slice(13, 16)}`;
  const variant = ((parseInt(hash[16], 16) & 3) | 8).toString(16) + hash.slice(17, 20);
  return [hash.slice(0, 8), hash.slice(8, 12), version, variant, hash.slice(20, 32)].join('-');
}

export function validateTeachingSeedEnv(env = process.env) {
  if (env.NODE_ENV === 'production' && env.ALLOW_TEACHING_SEED !== 'true') {
    throw new Error('Teaching seed requires explicit ALLOW_TEACHING_SEED=true in production');
  }

  const password = env.TEACHING_STAFF_PASSWORD || '';
  if (password.length < 12) {
    throw new Error('TEACHING_STAFF_PASSWORD must be set in environment and be at least 12 characters');
  }
  if (env.NODE_ENV === 'production' && password === 'UniLibDemo!2026') {
    throw new Error('TEACHING_STAFF_PASSWORD must not reuse the local demo default in production');
  }

  return password;
}

export async function seedTeachingAccounts(env = process.env) {
  const password = validateTeachingSeedEnv(env);
  const passwordHash = await bcrypt.hash(password, 10);
  const prisma = new PrismaClient();

  try {
    const seeded = [];
    for (let i = 0; i < TEACHING_ACCOUNTS.length; i += 1) {
      const account = TEACHING_ACCOUNTS[i];
      const userId = deterministicUserId(i + 1);
      await prisma.user.upsert({
        where: { username: account.username },
        update: {
          email: account.email,
          fullName: account.fullName,
          passwordHash,
          role: account.role,
          isActive: true,
        },
        create: {
          id: userId,
          username: account.username,
          email: account.email,
          fullName: account.fullName,
          passwordHash,
          role: account.role,
          isActive: true,
        },
      });
      seeded.push({ username: account.username, role: account.role });
    }

    console.log(
      JSON.stringify(
        {
          seededTeachingAccounts: seeded,
          passwordSource: 'environment',
        },
        null,
        2
      )
    );
    return seeded;
  } finally {
    await prisma.$disconnect();
  }
}

const isDirectExecution =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectExecution) {
  await seedTeachingAccounts();
}
