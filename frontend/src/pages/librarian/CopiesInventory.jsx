import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../../api/endpoints.js';
import { useN2Query } from './useN2Query.js';
import { isMockMode } from '../../api/client.js';
import { EMPTY_COPY, COPY_LIMITS, DIRECT_STATUSES, isCirculating, validateCopy, catalogError } from './catalogValidation.js';
import { Field, FormDialog, LoadError, N2SkeletonTable, Notice, PageControls, errorText } from './N2Ui.jsx';
import '../../styles/staff.css';

const COLUMNS = ['Copy ID', 'Barcode', 'Book title', 'Status', 'Shelf location', 'Condition notes', 'Actions'];
export default function CopiesInventory() {
  const [searchParams, setSearchParams] = useSearchParams();
  const titleId = searchParams.get('titleId') || '';
  const [draftSearch, setDraftSearch] = useState('');
  const [copySearch, setCopySearch] = useState('');
  const [query, setQuery] = useState({ q: '', page: 1, revision: 0 });
  const [copyRevision, setCopyRevision] = useState(0);
  const [editor, setEditor] = useState(null);
  const [form, setForm] = useState({ ...EMPTY_COPY });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const titleList = useN2Query(api.books.search);
  const selected = useN2Query(api.books.get);
  const inventory = useN2Query(api.copies.list);
  const { execute: loadTitles, reset: resetTitles } = titleList;
  const { execute: loadTitle, reset: resetTitle } = selected;
  const { execute: loadCopies, reset: resetCopies } = inventory;
  const mock = isMockMode();
  useEffect(() => {
    if (mock) return undefined;
    loadTitles({ q: query.q, page: query.page, pageSize: 10, sort: 'title' }).catch(() => {});
    return undefined;
  }, [query, loadTitles, mock]);
  useEffect(() => {
    resetTitle(); resetCopies();
    if (!titleId || mock) return undefined;
    loadTitle(titleId).catch(() => {});
    loadCopies(titleId).catch(() => {});
    return undefined;
  }, [titleId, copyRevision, mock, loadTitle, resetTitle, loadCopies, resetCopies]);
  const refreshTitles = (page = query.page, q = query.q) => { resetTitles(); setQuery((old) => ({ q, page, revision: old.revision + 1 })); };
  const refreshCopies = () => { resetTitle(); resetCopies(); setCopyRevision((value) => value + 1); };
  const chooseTitle = (id) => { if (busy || id === titleId) return; setNotice(null); setEditor(null); setCopySearch(''); resetTitle(); resetCopies(); setSearchParams(id ? { titleId: id } : {}); };
  const open = (copy = null) => {
    setEditor(copy || {}); setErrors({}); setFormError('');
    setForm(copy ? { barcode: copy.barcode, shelfLocation: copy.shelfLocation, conditionNotes: copy.conditionNotes ?? '', status: copy.status } : { ...EMPTY_COPY });
  };
  const change = (name, value) => { setForm((old) => ({ ...old, [name]: value })); setErrors((old) => ({ ...old, [name]: '' })); setFormError(''); };
  async function save(event) {
    event.preventDefault(); if (lock.current || mock || !titleId) return;
    const validated = validateCopy(form, editor.id ? editor : null); setErrors(validated.errors); setFormError('');
    if (!validated.valid) return;
    lock.current = true; setBusy(true);
    try {
      if (editor.id) await api.copies.update(editor.id, validated.payload);
      else await api.copies.create(titleId, validated.payload);
      setNotice({ type: 'success', message: editor.id ? 'Book copy updated.' : 'Book copy registered.' }); setEditor(null); refreshCopies(); refreshTitles();
    } catch (error) {
      const mapped = catalogError(error, 'copy');
      if (mapped?.field) setErrors((old) => ({ ...old, [mapped.field]: mapped.message }));
      setFormError(errorText(error, 'copy'));
    } finally { lock.current = false; setBusy(false); }
  }
  async function remove(copy) {
    if (lock.current || mock) return;
    if (isCirculating(copy.status)) { setNotice({ type: 'error', message: 'BR-09: Borrowed or Reserved copies cannot be decommissioned.' }); return; }
    if (!window.confirm(`Decommission ${copy.barcode}? Copies with circulation history cannot be removed (BR-09).`)) return;
    lock.current = true; setBusy(true);
    try { await api.copies.remove(copy.id); setNotice({ type: 'success', message: 'Book copy decommissioned.' }); refreshCopies(); refreshTitles(); }
    catch (error) { setNotice({ type: 'error', message: errorText(error, 'copy') }); }
    finally { lock.current = false; setBusy(false); }
  }
  const titles = titleList.data?.items ?? [];
  const title = selected.data;
  const rows = inventory.data?.items ?? [];
  const visibleRows = rows.filter(c => [c.id, c.barcode].some(v => String(v ?? '').toLowerCase().includes(copySearch.trim().toLowerCase())));
  const count = status => rows.filter(c => c.status === status).length;
  const waiting = inventory.loading || selected.loading || (!inventory.data && !inventory.error);
  const titleWaiting = titleList.loading || (!titleList.data && !titleList.error);
  return <section className="staff-page" aria-labelledby="n2-copies-heading">
    <header className="staff-heading"><div><h1 id="n2-copies-heading">Book Copy Inventory</h1><p>Register and maintain copies for a selected title.</p></div>
      <button type="button" className="staff-primary" disabled={busy || mock || !title || title.id !== titleId || waiting || Boolean(inventory.error)} onClick={() => open()}>+ Register copy</button></header>
    {mock ? <div role="alert" className="n2-error">N2 requires the real backend. Set VITE_USE_MOCK=false, restart Vite and sign in again.</div> : <>
      <Notice notice={notice} onDismiss={() => setNotice(null)} />
      <section className="staff-panel"><h2>Select a title</h2>
        <form className="staff-search" onSubmit={(event) => { event.preventDefault(); refreshTitles(1, draftSearch.trim()); }}><label htmlFor="n2-copy-search">Find title / ISBN / author</label><input id="n2-copy-search" maxLength={150} value={draftSearch} onChange={(event) => setDraftSearch(event.target.value)} /><button type="submit" className="staff-secondary" disabled={busy}>Search titles</button></form>
        {titleList.error ? <LoadError message={errorText(titleList.error, 'title')} onRetry={() => refreshTitles()} /> : titleWaiting ? <N2SkeletonTable columns={['Title', 'ISBN']} rows={3} /> : <>
          <label className="staff-field">Book title<select value={titleId} disabled={busy} onChange={(event) => chooseTitle(event.target.value)}><option value="">Select book title</option>
            {titleId && !titles.some((book) => book.id === titleId) && <option value={titleId}>{title?.title || 'Selected title (other page)'}</option>}
            {titles.map((book) => <option key={book.id} value={book.id}>{book.title} ({book.isbn})</option>)}</select></label>
          {titles.length === 0 && <p role="status">No titles match the search.</p>}
          <PageControls pagination={titleList.data?.pagination} page={query.page} busy={busy} onPage={(page) => refreshTitles(page)} />
        </>}
      </section>
      <section className="staff-panel"><h2>Copy inventory</h2>
        {!titleId ? <p role="status">Choose a title to view its copies.</p> : selected.error || inventory.error ? <LoadError message={errorText(selected.error || inventory.error, 'copy')} onRetry={refreshCopies} /> : waiting || title?.id !== titleId ? <N2SkeletonTable columns={COLUMNS} /> : <>
          <div className="staff-title-summary"><div><h3>{title.title}</h3><p>{title.author ?? '—'} · ISBN {title.isbn ?? '—'}</p></div><button className="staff-secondary" type="button" disabled={busy} onClick={() => chooseTitle('')}>Change book</button></div>
          <div className="staff-stats">{[['Total copies', rows.length], ['Available', count('Available')], ['Borrowed', count('Borrowed')], ['Reserved', count('Reserved')], ['Damaged / Lost', count('Damaged') + count('Lost')]].map(([label, value]) => <div className="staff-stat" key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>
          <div className="staff-toolbar"><label className="staff-field">Search copies<input placeholder="Barcode or copy ID" value={copySearch} onChange={e => setCopySearch(e.target.value)} /></label><button className="staff-secondary" type="button" disabled={busy} onClick={refreshCopies}>Refresh copies</button></div>
          {visibleRows.length === 0 ? <p role="status">{rows.length ? 'No copies match the search.' : 'No copies registered for this title.'}</p> : <div className="staff-scroll"><table className="staff-table"><thead><tr>{COLUMNS.map((name) => <th scope="col" key={name}>{name}</th>)}</tr></thead><tbody>{visibleRows.map((copy) => <tr key={copy.id}><td className="staff-id">{copy.id}</td><td>{copy.barcode}</td><td>{title.title}</td><td><span className={`staff-status ${copy.status === 'Available' ? 'is-ok' : 'is-' + copy.status.toLowerCase()}`}>{copy.status}</span></td><td>{copy.shelfLocation}</td><td>{copy.conditionNotes || '—'}</td><td><div className="staff-actions">
            <button className="staff-secondary" type="button" disabled={busy} onClick={() => open(copy)}>Edit</button><button className="staff-danger" type="button" disabled={busy || isCirculating(copy.status)} title={isCirculating(copy.status) ? 'BR-09: circulation controls this copy' : 'History checked by server'} onClick={() => remove(copy)}>Decommission</button>
          </div></td></tr>)}</tbody></table></div>}
          <p className="staff-hint">Borrowed/Reserved status is controlled by circulation. Decommissioning also requires no circulation history (BR-09).</p>
        </>}
      </section>
    </>}
    {editor && <FormDialog title={editor.id ? 'Edit book copy' : 'Register book copy'} busy={busy} onClose={() => setEditor(null)}>
      <form noValidate aria-busy={busy} onSubmit={save}><div className="n2-form-grid">
        <Field name="barcode" label="Barcode" value={form.barcode} onChange={change} error={errors.barcode} required maxLength={COPY_LIMITS.barcode} disabled={busy || Boolean(editor.id)} />
        <Field name="shelfLocation" label="Shelf location" value={form.shelfLocation} onChange={change} error={errors.shelfLocation} required maxLength={COPY_LIMITS.shelfLocation} disabled={busy} />
        <Field name="conditionNotes" label="Condition notes" value={form.conditionNotes} onChange={change} error={errors.conditionNotes} disabled={busy} />
        {editor.id && <label className="staff-field">Status<select value={form.status} onChange={(event) => change('status', event.target.value)} disabled={busy || isCirculating(editor.status)} aria-invalid={Boolean(errors.status)}>
          {(isCirculating(editor.status) ? [editor.status] : DIRECT_STATUSES).map((status) => <option key={status}>{status}</option>)}
        </select>{errors.status && <small className="staff-error" role="alert">{errors.status}</small>}</label>}
        {!editor.id && <p className="staff-hint">New copies start as Available.</p>}
      </div>{formError && <p role="alert" className="n2-error">{formError}</p>}
        <footer className="n2-dialog-actions"><button type="button" className="staff-secondary" disabled={busy} onClick={() => setEditor(null)}>Cancel</button><button type="submit" className="staff-primary" disabled={busy}>{busy ? 'Saving…' : 'Save copy'}</button></footer>
      </form>
    </FormDialog>}
  </section>;
}
