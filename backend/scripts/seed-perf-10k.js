import { performance } from 'node:perf_hooks';
import { PrismaClient } from '@prisma/client';
import { validateTestDatabaseUrl } from './test-db-url.js';

const TOTAL_TITLES = Number(process.env.PERF_TITLES || 10000);
const BATCH_SIZE = 1000;

const url = validateTestDatabaseUrl(
  process.env.TEST_DATABASE_URL ||
    process.env.DATABASE_URL ||
    'postgresql://unilib:unilib_dev_only@127.0.0.1:55433/unilib_test?schema=public'
);

const prisma = new PrismaClient({ datasources: { db: { url } } });

const CATEGORIES = [
  'Software Engineering',
  'Databases',
  'Networks',
  'Information Systems',
  'Algorithms',
];

const PREFIXES = [
  'Clean',
  'Distributed',
  'Modern',
  'Applied',
  'Practical',
  'Database',
  'Algorithms',
  'Security',
  'Systems',
  'Khoa học',
];

const SUFFIXES = [
  'Architecture',
  'Systems',
  'Design',
  'Patterns',
  'Engineering',
  'Internals',
  'Foundations',
  'Handbook',
  'Principles',
  'Dữ liệu',
];

async function main() {
  const started = performance.now();
  if (process.argv.includes('--empty-only')) {
    const counts = await Promise.all([
      prisma.bookTitle.count(), prisma.bookCopy.count(), prisma.user.count(),
      prisma.loan.count(), prisma.reservation.count(),
    ]);
    if (counts.some(Boolean)) throw new Error('Empty-only seed requires a fresh, empty test database');
  } else {
    await prisma.$executeRawUnsafe(
      'TRUNCATE TABLE "reservations", "loans", "book_copies", "book_titles", "users" RESTART IDENTITY CASCADE'
    );
  }

  for (let offset = 0; offset < TOTAL_TITLES; offset += BATCH_SIZE) {
    const count = Math.min(BATCH_SIZE, TOTAL_TITLES - offset);
    const titles = [];
    for (let i = 0; i < count; i += 1) {
      const idx = offset + i + 1;
      const prefix = PREFIXES[idx % PREFIXES.length];
      const suffix = SUFFIXES[Math.floor(idx / PREFIXES.length) % SUFFIXES.length];
      titles.push({
        isbn: `9790000${String(idx).padStart(6, '0')}`,
        title: `${prefix} ${suffix} Vol ${idx}`,
        author: `Author ${(idx % 200) + 1}`,
        category: CATEGORIES[idx % CATEGORIES.length],
        publisher: 'UniLib Perf Press',
        publicationYear: 1995 + (idx % 32),
        isActive: true,
      });
    }
    await prisma.bookTitle.createMany({ data: titles });
  }

  const seededCount = await prisma.bookTitle.count();
  const elapsed = ((performance.now() - started) / 1000).toFixed(2);
  console.log(`Seeded ${seededCount} book_titles into unilib_test in ${elapsed}s`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
