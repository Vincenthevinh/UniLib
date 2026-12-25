-- Store normalized values to avoid repeated unaccent work during index rechecks.
ALTER TABLE book_titles
  ADD COLUMN title_search text GENERATED ALWAYS AS (unilib_search_text(title)) STORED,
  ADD COLUMN author_search text GENERATED ALWAYS AS (unilib_search_text(author)) STORED,
  ADD COLUMN category_search text GENERATED ALWAYS AS (unilib_search_text(category)) STORED,
  ADD COLUMN isbn_search text GENERATED ALWAYS AS (unilib_search_text(isbn)) STORED;
CREATE INDEX book_titles_title_search_trgm ON book_titles USING GIN (title_search gin_trgm_ops);
CREATE INDEX book_titles_author_search_trgm ON book_titles USING GIN (author_search gin_trgm_ops);
CREATE INDEX book_titles_category_search_trgm ON book_titles USING GIN (category_search gin_trgm_ops);
CREATE INDEX book_titles_isbn_search_trgm ON book_titles USING GIN (isbn_search gin_trgm_ops);
