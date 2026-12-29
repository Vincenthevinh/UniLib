import "dotenv/config";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { PrismaClient } from "@prisma/client";

const root = resolve(import.meta.dirname, "../..");
const schema = readFileSync(resolve(root, "backend/prisma/schema.prisma"), "utf8");
const dbml = readFileSync(resolve(root, "database/erd.dbml"), "utf8");
const migration = readFileSync(resolve(root, "backend/prisma/migrations/20261123000000_init/migration.sql"), "utf8");
const spec = readFileSync(resolve(root, "docs/pa3/data-design.md"), "utf8");

const scalarTypes = new Set(["String", "Int", "Boolean", "DateTime", "Role", "CopyStatus", "ReservationStatus"]);
const models = new Map();
for (const match of schema.matchAll(/model\s+(\w+)\s*{([\s\S]*?)\n}/g)) {
  const name = match[1];
  const body = match[2];
  const table = body.match(/@@map\("([^"]+)"\)/)?.[1];
  assert.ok(table, "Missing @@map on " + name);
  const fields = [];
  for (const line of body.split("\n")) {
    const parts = line.trim().split(/\s+/);
    if (parts.length < 2) continue;
    if (!scalarTypes.has(parts[1].replace("?", ""))) continue;
    const dbName = line.match(/@map\("([^"]+)"\)/)?.[1] || parts[0];
    fields.push(dbName);
  }
  models.set(table, { name, columns: fields.sort() });
}
assert.equal(models.size, 5, "Expected five normalized models");

const diagrams = new Map();
for (const match of dbml.matchAll(/Table\s+(\w+)\s*{([\s\S]*?)\n}/g)) {
  const rows = [];
  for (const line of match[2].split("\n")) {
    const column = line.match(/^\s{2}([A-Za-z_]\w*)\s+(?:uuid|varchar|boolean|smallint|timestamptz|Role|CopyStatus|ReservationStatus|text)\b/);
    if (column) rows.push(column[1]);
  }
  diagrams.set(match[1], rows.sort());
}
assert.equal(diagrams.size, 5, "ERD must show five tables");

const prisma = new PrismaClient();
try {
  const liveColumns = await prisma.$queryRawUnsafe(
    "SELECT table_name, column_name FROM information_schema.columns WHERE table_schema='public' AND table_name IN ('users','book_titles','book_copies','loans','reservations')"
  );
  for (const [table, model] of models) {
    const actual = liveColumns.filter((row) => row.table_name === table).map((row) => row.column_name).sort();
    assert.deepEqual(actual, model.columns, table + " live SQL != Prisma schema");
    assert.deepEqual(diagrams.get(table), model.columns, table + " DBML != Prisma schema");
    assert.ok(migration.includes('CREATE TABLE "' + table + '"'), "Migration missing table " + table);
    assert.ok(spec.includes(table), "Data Specification missing table " + table);
  }
  const liveIndexes = await prisma.$queryRawUnsafe("SELECT c.relname AS indexname, i.indisvalid, i.indisready, i.indisunique, pg_get_indexdef(i.indexrelid) AS definition, pg_get_expr(i.indpred, i.indrelid) AS predicate FROM pg_index i JOIN pg_class c ON c.oid=i.indexrelid JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public'");
  const names = new Map(liveIndexes.map((row) => [row.indexname, row]));
  const required = [
    "users_username_key", "users_email_key",
    "book_titles_isbn_key", "book_copies_barcode_key",
    "book_titles_title_idx", "book_titles_category_publication_year_idx",
    "loans_copy_id_returned_at_idx", "loans_due_at_returned_at_idx",
    "reservations_title_id_status_created_at_idx", "reservations_reader_id_status_idx",
    "reservations_status_expires_at_idx",
    "book_copies_title_id_status_idx", "loans_reader_id_returned_at_idx",
    "reservations_title_id_created_at_idx", "loans_copy_active_unique",
    "reservations_ready_copy_unique", "reservations_active_reader_title_unique",
    "book_titles_title_trgm", "book_titles_author_trgm",
    "book_titles_category_trgm", "book_titles_isbn_trgm",
    "book_titles_title_folded_trgm", "book_titles_author_folded_trgm",
    "book_titles_category_folded_trgm", "book_titles_isbn_folded_trgm",
    "book_titles_title_search_trgm", "book_titles_author_search_trgm",
    "book_titles_category_search_trgm", "book_titles_isbn_search_trgm",
  ];
  for (const name of required) {
    const index = names.get(name);
    assert.ok(index?.indisvalid && index?.indisready, "Missing or invalid index " + name);
    if (name.endsWith("_key") || name.endsWith("_unique")) assert.ok(index.indisunique, "Not unique: " + name);
    if (name.endsWith("_trgm")) assert.match(index.definition, /USING gin .*gin_trgm_ops/i);
    if (name.includes("_folded_")) assert.match(index.definition, /unilib_search_text/i);
  }
  assert.match(names.get("loans_copy_active_unique").predicate, /returned_at IS NULL/i);
  assert.match(names.get("reservations_ready_copy_unique").predicate, /Ready.*held_copy_id IS NOT NULL/i);
  assert.match(names.get("reservations_active_reader_title_unique").predicate, /Pending.*Ready/i);
  const fks = await prisma.$queryRawUnsafe("SELECT conname, confdeltype::text AS action FROM pg_constraint WHERE contype='f' AND connamespace='public'::regnamespace");
  const expectedFks = ["book_copies_title_id_fkey", "loans_reader_id_fkey", "loans_copy_id_fkey",
    "reservations_reader_id_fkey", "reservations_title_id_fkey", "reservations_held_copy_id_fkey"];
  for (const name of expectedFks) assert.equal(fks.find(fk => fk.conname === name)?.action, "r", name + " must RESTRICT");
  console.log(JSON.stringify({ status: "PASS", tables: [...models.keys()], checkedColumns: liveColumns.length, checkedIndexes: required.length, checkedForeignKeys: expectedFks.length }, null, 2));
} finally {
  await prisma.$disconnect();
}