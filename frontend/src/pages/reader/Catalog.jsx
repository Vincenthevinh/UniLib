import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Input,
  Select,
  Badge,
  EmptyState,
  Pagination,
  ErrorBanner,
  SkeletonCard,
  Button,
} from '../../components';
import api from '../../api/endpoints';
import { useDelayedLoading } from '../../hooks';

const PAGE_SIZE = 10;
const DEFAULT_SORT = 'title';
const SORT_OPTIONS = new Set(['title', 'year']);

function parsePage(value) {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

function parseQuery(searchParams) {
  const requestedSort = searchParams.get('sort');
  return {
    searchQuery: searchParams.get('q') || '',
    category: searchParams.get('category') || '',
    availableNow: searchParams.get('available') === 'true',
    sortBy: SORT_OPTIONS.has(requestedSort) ? requestedSort : DEFAULT_SORT,
    page: parsePage(searchParams.get('page')),
  };
}

function resolveAvailableCount(item) {
  if (typeof item.availableCopies === 'number') return item.availableCopies;
  if (typeof item.available === 'number') return item.available;
  if (Array.isArray(item.copies)) {
    return item.copies.filter((copy) => copy.status === 'Available').length;
  }
  return 0;
}

function resolveTotalCopies(item) {
  if (typeof item.totalCopies === 'number') return item.totalCopies;
  if (typeof item.total === 'number') return item.total;
  if (Array.isArray(item.copies)) return item.copies.length;
  return null;
}

export default function Catalog() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = useMemo(() => parseQuery(searchParams), [searchParams]);
  const { searchQuery, category, availableNow, sortBy, page } = query;
  const [debouncedQuery, setDebouncedQuery] = useState(searchQuery);
  const [books, setBooks] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const requestId = useRef(0);
  const showSkeleton = useDelayedLoading(loading);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery), 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const updateQuery = useCallback((changes) => {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      Object.entries(changes).forEach(([key, value]) => {
        if (value === '' || value === false || value === 1 || value === undefined || value === null) {
          next.delete(key);
        } else {
          next.set(key, String(value));
        }
      });
      return next;
    });
  }, [setSearchParams]);

  useEffect(() => {
    const controller = new AbortController();
    const currentRequest = ++requestId.current;
    setLoading(true);
    setErrorMsg('');

    const params = {
      q: debouncedQuery.trim() || undefined,
      category: category || undefined,
      available: availableNow ? 'true' : undefined,
      sort: sortBy,
      page,
      pageSize: PAGE_SIZE,
    };

    api.books.search(params, { signal: controller.signal })
      .then((result) => {
        if (currentRequest !== requestId.current) return;
        const items = Array.isArray(result) ? result : result?.items || result?.books || [];
        const nextPagination = result?.pagination || null;
        const metadataCategories = Array.isArray(result?.categories) ? result.categories : [];
        setBooks(items);
        setPagination(nextPagination);
        setCategories((previous) => Array.from(new Set([
          ...previous,
          ...metadataCategories,
          ...items.map((book) => book.category).filter(Boolean),
          ...(category ? [category] : []),
        ])).sort());

        const totalPages = Math.max(1, nextPagination?.totalPages || Math.ceil((nextPagination?.total || items.length) / PAGE_SIZE));
        if (page > totalPages) {
          setSearchParams((current) => {
            const next = new URLSearchParams(current);
            next.set('page', String(totalPages));
            return next;
          });
        }
      })
      .catch((error) => {
        if (error?.name === 'AbortError' || currentRequest !== requestId.current) return;
        setErrorMsg(error?.error?.message || error?.message || 'Failed to load catalog titles.');
      })
      .finally(() => {
        if (currentRequest === requestId.current) setLoading(false);
      });

    return () => controller.abort();
  // The router setter is stable for this screen; excluding it prevents a URL write from
  // restarting the same request with the pre-debounce keyword.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [availableNow, category, debouncedQuery, page, reloadKey, sortBy]);

  const totalItems = typeof pagination?.total === 'number' ? pagination.total : books.length;
  const totalPages = Math.max(1, pagination?.totalPages || Math.ceil(totalItems / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const clearFilters = () => setSearchParams({});

  return (
    <section aria-labelledby="scr05-title" className="catalog-page">
      <div className="catalog-hero">
        <p className="catalog-eyebrow">University collection</p>
        <h1 id="scr05-title">Discover Your Next Book</h1>
        <p>Explore knowledge, ideas, and academic resources from across the university library.</p>
      </div>

      {errorMsg && <ErrorBanner message={errorMsg} onRetry={() => setReloadKey((value) => value + 1)} />}

      <div className="catalog-search-row">
        <Input
          id="catalog-search-input"
          label={null}
          aria-label="Search (Title, Author, Category, ISBN)"
          type="search"
          value={searchQuery}
          placeholder="Search by title, author, category or ISBN…"
          onChange={(event) => updateQuery({ q: event.target.value, page: 1 })}
        />
        <Button type="button" className="catalog-search-button">Search Catalog</Button>
      </div>
      <div className="catalog-toolbar" role="region" aria-label="Catalog filters">

        <Select
          id="catalog-category-select"
          label={null}
          aria-label="Category"
          placeholder={null}
          value={category}
          onChange={(event) => updateQuery({ category: event.target.value, page: 1 })}
          options={[
            { value: '', label: 'All Categories' },
            ...categories.map((value) => ({ value, label: value })),
          ]}
        />

        <label className={`catalog-checkbox${availableNow ? ' catalog-checkbox--active' : ''}`} htmlFor="catalog-available-now">
          <input
            id="catalog-available-now"
            type="checkbox"
            checked={availableNow}
            onChange={(event) => updateQuery({ available: event.target.checked, page: 1 })}
          />
          <span>Available now</span>
        </label>
        <Button type="button" variant="secondary" className="catalog-clear-button" onClick={clearFilters}>↻ Clear Filters</Button>

        <Select
          id="catalog-sort-select"
          label={null}
          aria-label="Sort by"
          value={sortBy}
          onChange={(event) => updateQuery({ sort: event.target.value, page: 1 })}
          options={[
            { value: 'title', label: 'Title (A–Z)' },
            { value: 'year', label: 'Year (Newest)' },
          ]}
        />
      </div>

      {!loading && !errorMsg && <div className="catalog-result-meta"><span>{totalItems} results · 10 per page</span></div>}
      {loading ? (
        <div className="catalog-results-grid reader-loading-reserve" aria-busy="true" aria-label="Loading catalog results">
          {showSkeleton && Array.from({ length: 6 }, (_, index) => <SkeletonCard key={index} />)}
        </div>
      ) : errorMsg ? null : books.length === 0 ? (
        <EmptyState
          title="No matching titles found"
          description="Try adjusting your search keyword, category filter, or Available now toggle."
        />
      ) : (
        <>
          <div className="catalog-grid">
            {books.map((book) => {
              const availableCount = resolveAvailableCount(book);
              const totalCopies = resolveTotalCopies(book);
              const bookId = book.id ?? book.titleId;
              return (
                <article key={bookId} className="catalog-card">
                  <div className="catalog-cover" aria-hidden="true">BOOK</div>
                  <div className="catalog-card-body">
                  <p className="catalog-card-category">{book.category || 'General collection'}</p>
                  <h2><Link to={`/reader/books/${bookId}`}>{book.title}</Link></h2>
                  <p className="catalog-card-author">{book.author || '—'}</p>
                  <p className="catalog-card-year">{book.publicationYear ?? book.year ?? '—'}</p>
                  <p>
                    <Badge
                      status={availableCount > 0 ? 'Available' : 'Inactive'}
                      label={availableCount > 0
                        ? `Available (${availableCount})`
                        : `Out of stock${totalCopies !== null ? ` (0 of ${totalCopies})` : ''}`}
                    />
                  </p>
                  <p className="catalog-card-count">{availableCount} available{totalCopies !== null ? ` · of ${totalCopies} copies` : ''}</p>
                  <Link className="catalog-card-link" to={`/reader/books/${bookId}`}>View Details</Link>
                  </div>
                </article>
              );
            })}
          </div>
          <Pagination
            page={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            pageSize={PAGE_SIZE}
            onPageChange={(nextPage) => updateQuery({ page: nextPage })}
          />
        </>
      )}
    </section>
  );
}
