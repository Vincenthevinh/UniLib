-- Accent-insensitive literal substring search; immutable wrapper for trigram indexes.
CREATE EXTENSION IF NOT EXISTS unaccent;
CREATE FUNCTION unilib_search_text(value text) RETURNS text
LANGUAGE sql IMMUTABLE STRICT PARALLEL SAFE
AS $$ SELECT lower(public.unaccent('public.unaccent'::regdictionary, value)) $$;
CREATE INDEX book_titles_title_folded_trgm ON book_titles USING GIN (unilib_search_text(title) gin_trgm_ops);
CREATE INDEX book_titles_author_folded_trgm ON book_titles USING GIN (unilib_search_text(author) gin_trgm_ops);
CREATE INDEX book_titles_category_folded_trgm ON book_titles USING GIN (unilib_search_text(category) gin_trgm_ops);
CREATE INDEX book_titles_isbn_folded_trgm ON book_titles USING GIN (unilib_search_text(isbn) gin_trgm_ops);
