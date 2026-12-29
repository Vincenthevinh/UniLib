import { prisma } from "../db.js";
import { HttpError, requireField, requireUuid } from "../lib/errors.js";

const copyFields = { id: true, barcode: true, status: true, shelfLocation: true, conditionNotes: true };

function parseNumber(value, fallback, min, max, name) {
  if (value === undefined) return fallback;
  const number = typeof value === "number" || (typeof value === "string" && /^\d+$/.test(value)) ? Number(value) : NaN;
  if (!Number.isInteger(number) || number < min || number > max) {
    throw new HttpError(400, "VALIDATION_ERROR", name + " must be an integer from " + min + " to " + max);
  }
  return number;
}

function bookView(book, detail = false) {
  const counts = { Available: 0, Borrowed: 0, Reserved: 0, Damaged: 0, Lost: 0 };
  for (const copy of book.copies) counts[copy.status] += 1;
  const { copies, ...fields } = book;
  const result = {
    ...fields,
    totalCopies: copies.length,
    availableCopies: counts.Available,
    borrowedCopies: counts.Borrowed,
    reservedCopies: counts.Reserved,
    damagedCopies: counts.Damaged,
    lostCopies: counts.Lost,
    shelfLocations: [...new Set(copies.map((copy) => copy.shelfLocation))].sort(),
  };
  if (detail) result.copies = copies;
  return result;
}

const withCopies = { copies: { select: copyFields, orderBy: { barcode: "asc" } } };

export async function listBooks(query) {
  const page = parseNumber(query.page, 1, 1, 1000000, "page");
  const pageSize = parseNumber(query.pageSize, 10, 1, 100, "pageSize");
  const sort = query.sort ?? "title";
  if (!["title", "year"].includes(sort)) {
    throw new HttpError(400, "VALIDATION_ERROR", "sort must be title or year");
  }
  if (query.available !== undefined && !["true", "false", "all"].includes(String(query.available))) {
    throw new HttpError(400, "VALIDATION_ERROR", "available must be true, false or all");
  }
  for (const key of ["q", "category", "available", "sort"]) {
    if (query[key] !== undefined && typeof query[key] !== "string") throw new HttpError(400, "VALIDATION_ERROR", key + " must be a single string");
  }
  const q = typeof query.q === "string" ? query.q.trim() : "";
  const category = typeof query.category === "string" ? query.category.trim() : "";
  if (q.length > 150 || category.length > 100) throw new HttpError(400, "VALIDATION_ERROR", "Search filter too long");
  if (q) {
    const pattern = "%" + q.replace(/[\\%_]/g, (character) => "\\" + character) + "%";
    const filters = ['is_active', '(title_search LIKE unilib_search_text($1) OR author_search LIKE unilib_search_text($1) OR category_search LIKE unilib_search_text($1) OR isbn_search LIKE unilib_search_text($1))'];
    const params = [pattern];
    if (category) {
      params.push(category);
      filters.push(`category ILIKE $${params.length}`);
    }
    if (query.available === "true") filters.push(`EXISTS (SELECT 1 FROM book_copies WHERE title_id = book_titles.id AND status = 'Available')`);
    const predicate = filters.join(' AND ');
    const order = sort === "year" ? 'publication_year DESC, title ASC, id ASC' : 'title ASC, id ASC';
    // Materialize the matching rows only inside PostgreSQL; send back one page and its total.
    const [{ total, ids }] = await prisma.$queryRawUnsafe(
      `WITH matched AS MATERIALIZED (SELECT id, title, publication_year FROM book_titles WHERE ${predicate})
       SELECT (SELECT count(*)::int FROM matched) AS total,
         ARRAY(SELECT id FROM matched ORDER BY ${order} LIMIT $${params.length + 1} OFFSET $${params.length + 2}) AS ids`,
      ...params, pageSize, (page - 1) * pageSize,
    );
    const books = ids.length ? await prisma.bookTitle.findMany({ where: { id: { in: ids }, isActive: true }, include: withCopies }) : [];
    const byId = new Map(books.map((book) => [book.id, book]));
    return { items: ids.filter((id) => byId.has(id)).map((id) => bookView(byId.get(id))), pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) } };
  }
  const where = { isActive: true };
  if (category) where.category = { equals: category, mode: "insensitive" };
  if (query.available === "true") where.copies = { some: { status: "Available" } };
  const orderBy = sort === "year"
    ? [{ publicationYear: "desc" }, { title: "asc" }, { id: "asc" }]
    : [{ title: "asc" }, { id: "asc" }];
  const [total, books] = await Promise.all([
    prisma.bookTitle.count({ where }),
    prisma.bookTitle.findMany({ where, include: withCopies, orderBy, skip: (page - 1) * pageSize, take: pageSize }),
  ]);
  return { items: books.map((book) => bookView(book)), pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) } };
}

export async function getBook(id) {
  requireUuid(id);
  const book = await prisma.bookTitle.findFirst({ where: { id, isActive: true }, include: withCopies });
  if (!book) throw new HttpError(404, "BOOK_NOT_FOUND", "Book title not found");
  return bookView(book, true);
}

function bookInput(input, partial = false) {
  const data = {};
  for (const key of ["isbn", "title", "author", "category"]) {
    if (!partial || input[key] !== undefined) {
      const max = key === "isbn" ? 32 : key === "title" || key === "author" ? 300 : 100;
      data[key] = requireField(input[key], key, max);
    }
  }
  if (!partial || input.publicationYear !== undefined) {
    data.publicationYear = parseNumber(input.publicationYear, NaN, 1, 2100, "publicationYear");
  }
  if (input.publisher !== undefined) {
    data.publisher = input.publisher === null ? null : requireField(input.publisher, "publisher", 160);
  }
  if (partial && input.isActive !== undefined) {
    if (typeof input.isActive !== "boolean") throw new HttpError(400, "VALIDATION_ERROR", "isActive must be boolean");
    data.isActive = input.isActive;
  }
  return data;
}

async function duplicateAs(work, code, message) {
  try { return await work(); } catch (error) {
    if (error?.code === "P2002") throw new HttpError(409, code, message);
    throw error;
  }
}

async function lockTitle(tx, id) {
  await tx.$queryRawUnsafe('SELECT id FROM "book_titles" WHERE id = $1::uuid FOR UPDATE', id);
}

async function lockedCopy(tx, id) {
  const lookup = await tx.bookCopy.findUnique({ where: { id } });
  if (!lookup) throw new HttpError(404, "COPY_NOT_FOUND", "Book copy not found");
  // Same lock order as checkout/return: title, then physical copy.
  await lockTitle(tx, lookup.titleId);
  await tx.$queryRawUnsafe('SELECT id FROM "book_copies" WHERE id = $1::uuid FOR UPDATE', id);
  const copy = await tx.bookCopy.findUnique({ where: { id } });
  if (!copy) throw new HttpError(404, "COPY_NOT_FOUND", "Book copy not found");
  return copy;
}

function notes(value) {
  if (value == null) return null;
  if (typeof value !== "string") throw new HttpError(400, "VALIDATION_ERROR", "conditionNotes must be a string or null");
  return value;
}

export async function createBook(input) {
  const data = bookInput(input);
  const book = await duplicateAs(() => prisma.bookTitle.create({ data, include: withCopies }), "ISBN_DUPLICATE", "ISBN already exists");
  return bookView(book, true);
}

async function ensureTitleCanDeactivate(tx, id) {
  const [copies, holds] = await Promise.all([
    tx.bookCopy.count({ where: { titleId: id } }),
    tx.reservation.count({ where: { titleId: id, status: { in: ["Pending", "Ready"] } } }),
  ]);
  if (copies || holds) throw new HttpError(409, "TITLE_IN_USE", "Title has copies or active reservations");
}

export async function updateBook(id, input) {
  requireUuid(id);
  const data = bookInput(input, true);
  if (!Object.keys(data).length) throw new HttpError(400, "VALIDATION_ERROR", "No editable fields");
  return duplicateAs(() => prisma.$transaction(async (tx) => {
    await lockTitle(tx, id);
    const existing = await tx.bookTitle.findUnique({ where: { id } });
    if (!existing || !existing.isActive) throw new HttpError(404, "BOOK_NOT_FOUND", "Book title not found");
    if (data.isActive === false) await ensureTitleCanDeactivate(tx, id);
    const book = await tx.bookTitle.update({ where: { id }, data, include: withCopies });
    return bookView(book, true);
  }), "ISBN_DUPLICATE", "ISBN already exists");
}

export async function deactivateBook(id) {
  return updateBook(id, { isActive: false });
}

export async function listCopies(titleId) {
  await getBook(titleId);
  return prisma.bookCopy.findMany({ where: { titleId }, orderBy: { barcode: "asc" }, select: copyFields });
}

export async function listInventory(titleId) {
  if (titleId !== undefined) requireUuid(titleId, "bookId");
  return prisma.bookCopy.findMany({
    where: { title: { isActive: true }, ...(titleId ? { titleId } : {}) },
    orderBy: { barcode: "asc" }, select: { ...copyFields, titleId: true },
  });
}

export async function getCopy(id) {
  requireUuid(id);
  const copy = await prisma.bookCopy.findUnique({ where: { id }, select: { ...copyFields, titleId: true } });
  if (!copy) throw new HttpError(404, "COPY_NOT_FOUND", "Book copy not found");
  return copy;
}

export async function createCopy(titleId, input) {
  requireUuid(titleId, "titleId");
  const data = {
    titleId, barcode: requireField(input.barcode, "barcode", 80),
    shelfLocation: requireField(input.shelfLocation, "shelfLocation", 100),
    conditionNotes: notes(input.conditionNotes), status: "Available",
  };
  return duplicateAs(() => prisma.$transaction(async (tx) => {
    await lockTitle(tx, titleId);
    const title = await tx.bookTitle.findUnique({ where: { id: titleId } });
    if (!title || !title.isActive) throw new HttpError(404, "BOOK_NOT_FOUND", "Book title not found");
    return tx.bookCopy.create({ data, select: copyFields });
  }), "BARCODE_DUPLICATE", "Barcode already exists");
}

export async function updateCopy(id, input) {
  requireUuid(id);
  const data = {};
  if (input.shelfLocation !== undefined) data.shelfLocation = requireField(input.shelfLocation, "shelfLocation", 100);
  if (input.conditionNotes !== undefined) data.conditionNotes = notes(input.conditionNotes);
  if (input.status !== undefined) {
    if (!["Available", "Damaged", "Lost"].includes(input.status)) {
      throw new HttpError(422, "COPY_STATUS_INVALID", "Only Available, Damaged or Lost may be set directly");
    }
    data.status = input.status;
  }
  if (!Object.keys(data).length) throw new HttpError(400, "VALIDATION_ERROR", "No editable fields");
  return prisma.$transaction(async (tx) => {
    const copy = await lockedCopy(tx, id);
    if (data.status !== undefined && ["Borrowed", "Reserved"].includes(copy.status)) {
      throw new HttpError(409, "COPY_IN_USE", "Circulation controls Borrowed and Reserved copies");
    }
    return tx.bookCopy.update({ where: { id }, data, select: copyFields });
  });
}

export async function deleteCopy(id) {
  requireUuid(id);
  return prisma.$transaction(async (tx) => {
    const copy = await lockedCopy(tx, id);
    if (["Borrowed", "Reserved"].includes(copy.status)) {
      throw new HttpError(409, "COPY_IN_USE", "Borrowed or Reserved copies cannot be decommissioned");
    }
    const [loans, holds] = await Promise.all([
      tx.loan.count({ where: { copyId: id } }),
      tx.reservation.count({ where: { heldCopyId: id } }),
    ]);
    if (loans || holds) throw new HttpError(409, "COPY_HAS_HISTORY", "Copy has historical circulation records");
    await tx.bookCopy.delete({ where: { id } });
  });
}
