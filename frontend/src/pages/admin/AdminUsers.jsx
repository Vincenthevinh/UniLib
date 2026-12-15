import React, { useCallback, useRef, useState } from 'react';
import { SkeletonTable, EmptyState, ErrorBanner } from '../../components';
import { staffManagement } from '../../services/staffManagement.js';
import { useN4Query } from '../../hooks/useN4Query.js';
import { formatBusinessError } from '../../api/businessErrors.js';
import { roles, validateUser, rowsOf } from '../librarian/n4Rules.js';
import '../../styles/staff.css';
const blank = { username: '', email: '', fullName: '', password: '', role: 'Reader', isActive: true };
export default function AdminUsers() {
  const [page, setPage] = useState(1);
  const query = useCallback(async () => { const result = await staffManagement.users(page); return { items: rowsOf(result), pagination: result.pagination ?? result.data?.pagination }; }, [page]);
  const { data, loading, error, reload } = useN4Query(query);
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  async function mutate(operation, success, onSuccess) {
    if (lock.current) return;
    lock.current = true; setBusy(true); setNotice(null);
    try { await operation(); onSuccess?.(); setNotice({ message: success }); await reload(); }
    catch (err) { setNotice({ message: formatBusinessError(err), error: true }); }
    finally { lock.current = false; setBusy(false); }
  }
  function create(event) {
    event.preventDefault();
    const invalid = validateUser(form); setErrors(invalid);
    if (Object.keys(invalid).length) return;
    void mutate(() => staffManagement.create({ ...form, username: form.username.trim(), email: form.email.trim().toLowerCase(), fullName: form.fullName.trim() }), 'User created.', () => setForm(blank));
  }
  function changeRole(user, role) {
    if (role === user.role || !window.confirm(`Change role of ${user.username} to ${role}?`)) return;
    void mutate(() => staffManagement.role(user.id, role), 'Role updated.');
  }
  function changeStatus(user) {
    const action = user.isActive ? 'Deactivate' : 'Activate';
    if (!window.confirm(`${action} ${user.username}?`)) return;
    void mutate(() => staffManagement.status(user.id, !user.isActive), `${action} completed.`);
  }
  const rows = data?.items ?? [];
  const totalPages = data?.pagination?.totalPages ?? 1;
  return <section className="staff-page" aria-labelledby="users-title">
    <header className="staff-heading"><div><p className="staff-eyebrow">SCR-02 · Administrator</p><h1 id="users-title">User Management</h1></div><button className="staff-secondary" disabled={busy || loading} onClick={reload}>Refresh</button></header>
    {notice && (notice.error ? <ErrorBanner title="Operation failed" message={notice.message} /> : <p className="staff-notice" role="status">{notice.message}</p>)}
    <section className="staff-panel"><h2>Create user</h2><form className="staff-form" onSubmit={create} noValidate>
      { [['username','Username','text'],['email','Email','email'],['fullName','Full name','text'],['password','Initial password','password']].map(([key,label,type]) => <label className="staff-field" key={key}>{label}<input type={type} autoComplete={key === 'password' ? 'new-password' : undefined} value={form[key]} disabled={busy} aria-invalid={Boolean(errors[key])} aria-describedby={errors[key] ? `n4-${key}` : undefined} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}/>{errors[key] && <small className="staff-error" id={`n4-${key}`}>{errors[key]}</small>}</label>)}
      <label className="staff-field">Role<select disabled={busy} value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>{roles.map(r => <option key={r}>{r}</option>)}</select></label>
      <label className="staff-checkbox"><input type="checkbox" disabled={busy} checked={form.isActive} onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))}/> Active account</label>
      <button type="submit" className="staff-primary" disabled={busy || loading}>{busy ? 'Saving…' : 'Create user'}</button>
    </form></section>
    <section className="staff-panel"><h2>User accounts</h2>{loading ? <SkeletonTable rows={5} cols={6} /> : error ? <ErrorBanner message={error} onRetry={reload} /> : !rows.length ? <EmptyState title="No user accounts" /> : <div className="staff-scroll"><table className="staff-table"><thead><tr>{['Username','Name','Email','Role','Status','Action'].map(h => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{rows.map(u => <tr key={u.id}><td>{u.username}</td><td>{u.fullName}</td><td>{u.email}</td><td><select aria-label={`Role for ${u.username}`} disabled={busy} value={u.role} onChange={e => changeRole(u,e.target.value)}>{roles.map(r => <option key={r}>{r}</option>)}</select></td><td>{u.isActive ? 'Active' : 'Inactive'}</td><td><button type="button" className="staff-secondary" disabled={busy} onClick={() => changeStatus(u)}>{u.isActive ? 'Deactivate' : 'Activate'}</button></td></tr>)}</tbody></table></div>}
      <nav className="staff-pager" aria-label="User pagination"><button disabled={busy || loading || page <= 1} onClick={() => setPage(p => p - 1)}>Previous</button><span>Page {page} / {totalPages}</span><button disabled={busy || loading || page >= totalPages} onClick={() => setPage(p => p + 1)}>Next</button></nav>
    </section>
  </section>;
}
