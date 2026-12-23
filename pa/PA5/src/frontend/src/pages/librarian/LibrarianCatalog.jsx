import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/endpoints.js';
import { isMockMode } from '../../api/client.js';
import { useN2Query } from './useN2Query.js';
import { EMPTY_TITLE, TITLE_LIMITS, validateTitle, catalogError } from './catalogValidation.js';
import { Field, FormDialog, LoadError, N2SkeletonTable, Notice, PageControls, errorText } from './N2Ui.jsx';
import '../../styles/staff.css';

const COLUMNS = ['ISBN', 'Title', 'Author', 'Category', 'Publisher', 'Year', 'Total', 'Available', 'Actions'];
const fields = [['isbn','ISBN'], ['title','Title'], ['author','Author(s)'], ['category','Category'], ['publicationYear','Publication year'], ['publisher','Publisher']];

export default function LibrarianCatalog() {
  const [draftSearch, setDraftSearch] = useState('');
  const [draftCategory, setDraftCategory] = useState('');
  const [draftSort, setDraftSort] = useState('title');
  const [query, setQuery] = useState({ q: '', category: '', sort: 'title', page: 1, revision: 0 });
  const [editor, setEditor] = useState(null);
  const [form, setForm] = useState({ ...EMPTY_TITLE });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);
  const mutationLock = useRef(false);
  const list = useN2Query(api.books.search);
  const { execute, reset } = list;
  const mock = isMockMode();
  useEffect(() => {
    if (mock) return undefined;
    execute({ q: query.q, page: query.page, pageSize: 10, sort: query.sort, ...(query.category ? { category: query.category } : {}) }).catch(() => {});
    return undefined;
  }, [query, execute, mock]);
  const refresh = (page = query.page) => { reset(); setQuery((old) => ({ ...old, page, revision: old.revision + 1 })); };
  const changeQuery = (q, category, sort) => { reset(); setQuery((old) => ({ q, category, sort, page: 1, revision: old.revision + 1 })); };
  const open = (book = null) => {
    setEditor(book || {}); setErrors({}); setFormError('');
    setForm(book ? Object.fromEntries(Object.keys(EMPTY_TITLE).map((key) => [key, book[key] ?? ''])) : { ...EMPTY_TITLE });
  };
  const change = (name, value) => { setForm((old) => ({ ...old, [name]: value })); setErrors((old) => ({ ...old, [name]: '' })); setFormError(''); };
  async function save(event) {
    event.preventDefault(); if (mutationLock.current || mock) return;
    const validated = validateTitle(form); setErrors(validated.errors); setFormError('');
    if (!validated.valid) return;
    mutationLock.current = true; setBusy(true);
    try {
      if (editor.id) await api.books.update(editor.id, validated.payload);
      else await api.books.create(validated.payload);
      setEditor(null); setNotice({ type: 'success', message: editor.id ? 'Book title updated.' : 'Book title created.' });
      refresh(editor.id ? query.page : 1);
    } catch (error) {
      const mapped = catalogError(error, 'title');
      if (mapped?.field) setErrors((old) => ({ ...old, [mapped.field]: mapped.message }));
      setFormError(errorText(error, 'title'));
    } finally { mutationLock.current = false; setBusy(false); }
  }
  async function remove(book) {
    if (mutationLock.current || mock) return;
    if (book.totalCopies > 0) { setNotice({ type: 'error', message: 'BR-09: This title has physical copies and cannot be deleted.' }); return; }
    if (!window.confirm(`Deactivate “${book.title}”? The server checks copies and active reservations (BR-09).`)) return;
    mutationLock.current = true; setBusy(true);
    try {
      await api.books.remove(book.id);
      setNotice({ type: 'success', message: 'Book title deactivated.' });
      refresh(list.data?.items?.length === 1 && query.page > 1 ? query.page - 1 : query.page);
    } catch (error) { setNotice({ type: 'error', message: errorText(error, 'title') }); }
    finally { mutationLock.current = false; setBusy(false); }
  }
  const rows = list.data?.items ?? [];
  const waiting = list.loading || (!list.data && !list.error);
  return <section className="staff-page" aria-labelledby="n2-catalog-heading">
    <header className="staff-heading"><div><h1 id="n2-catalog-heading">Book Catalog Management</h1><p>Manage bibliographic records and physical inventory.</p></div>
      <button type="button" className="staff-primary" disabled={busy || mock} onClick={() => open()}>+ Create title</button></header>
    {mock ? <div role="alert" className="n2-error">N2 requires the real backend. Set VITE_USE_MOCK=false, restart Vite and sign in again.</div> : <>
      <Notice notice={notice} onDismiss={() => setNotice(null)} />
      <section className="staff-panel">
        <form className="staff-toolbar" onSubmit={(event) => { event.preventDefault(); changeQuery(draftSearch.trim(), draftCategory.trim(), draftSort); }}>
          <label className="staff-field">Search titles<input id="n2-title-search" placeholder="Title, author or ISBN" value={draftSearch} maxLength={150} onChange={(event) => setDraftSearch(event.target.value)} /></label>
          <label className="staff-field">Category<input placeholder="All categories" value={draftCategory} maxLength={150} onChange={e => setDraftCategory(e.target.value)} /></label>
          <label className="staff-field">Sort<select value={draftSort} onChange={e => setDraftSort(e.target.value)}><option value="title">Title (A–Z)</option><option value="year">Newest year</option></select></label>
          <button type="submit" className="staff-secondary" disabled={busy}>Search</button>
        <button type="button" className="staff-secondary" disabled={busy} onClick={() => { setDraftSearch(''); setDraftCategory(''); setDraftSort('title'); changeQuery('', '', 'title'); }}>Reset filters</button>
          <button type="button" className="staff-secondary" disabled={busy || list.loading} onClick={() => refresh()}>Refresh</button>
        </form>
        {list.error ? <LoadError message={errorText(list.error, 'title')} onRetry={() => refresh()} /> : waiting ? <N2SkeletonTable columns={COLUMNS} /> : rows.length === 0 ? <p role="status">No titles found. Try another search or create a title.</p> :
          <div className="staff-scroll"><table className="staff-table"><thead><tr>{COLUMNS.map((name) => <th key={name} scope="col">{name}</th>)}</tr></thead><tbody>{rows.map((book) => <tr key={book.id}>
            <td>{book.isbn}</td><td><strong>{book.title}</strong></td><td>{book.author}</td><td>{book.category}</td><td>{book.publisher || '—'}</td><td>{book.publicationYear}</td><td>{book.totalCopies}</td><td><span className="staff-status is-ok">{book.availableCopies}</span></td>
            <td><div className="staff-actions"><Link className="n2-link" to={`/librarian/copies?titleId=${encodeURIComponent(book.id)}`}>Copies</Link>
              <button type="button" className="staff-secondary" disabled={busy} onClick={() => open(book)}>Edit</button>
              <button type="button" className="staff-danger" disabled={busy} aria-label={`Delete ${book.title}`} onClick={() => remove(book)}>Delete</button></div></td>
          </tr>)}</tbody></table></div>}
        {!list.error && <PageControls pagination={list.data?.pagination} page={query.page} busy={waiting || busy} onPage={refresh} />}
      </section>
    </>}
    {editor && <FormDialog title={editor.id ? 'Edit book title' : 'Create book title'} busy={busy} onClose={() => setEditor(null)}>
      <form noValidate onSubmit={save} aria-busy={busy}>
        <div className="n2-form-grid">{fields.map(([name, label]) => <Field key={name} name={name} label={label} value={form[name]} onChange={change} error={errors[name]} required={name !== 'publisher'} disabled={busy}
          type={name === 'publicationYear' ? 'number' : 'text'} maxLength={TITLE_LIMITS[name]} {...(name === 'publicationYear' ? { min: 1, max: 2100, step: 1 } : {})} />)}</div>
        {formError && <p role="alert" className="n2-error">{formError}</p>}
        <footer className="n2-dialog-actions"><button type="button" className="staff-secondary" disabled={busy} onClick={() => setEditor(null)}>Cancel</button><button className="staff-primary" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save title'}</button></footer>
      </form>
    </FormDialog>}
  </section>;
}
