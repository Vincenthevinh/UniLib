import React, { useCallback, useRef, useState } from 'react';
import { SkeletonTable, EmptyState, ErrorBanner, Modal } from '../../components';
import { staffManagement } from '../../services/staffManagement.js';
import { useN4Query } from '../../hooks/useN4Query.js';
import { formatBusinessError } from '../../api/businessErrors.js';
import { roles, validateUser, rowsOf } from '../librarian/n4Rules.js';
import '../../styles/staff.css';
import { FormDialog } from '../librarian/N2Ui.jsx';
const blank = { username: '', email: '', fullName: '', password: '', role: 'Reader', isActive: true };
export default function AdminUsers() {
  const [page, setPage] = useState(1);
  const [draft, setDraft] = useState('');
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [creating, setCreating] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const query = useCallback(async () => { const result = await staffManagement.users(page, { ...(search ? { search } : {}), ...(roleFilter ? { role: roleFilter } : {}), ...(statusFilter ? { isActive: statusFilter === 'active' } : {}) }); return { items: rowsOf(result), pagination: result.pagination ?? result.data?.pagination ?? { totalPages: Math.ceil((result.total ?? result.data?.total ?? 0) / 10) } }; }, [page, search, roleFilter, statusFilter]);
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
    void mutate(() => staffManagement.create({ ...form, username: form.username.trim(), email: form.email.trim().toLowerCase(), fullName: form.fullName.trim() }), 'User created.', () => { setForm(blank); setCreating(false); });
  }
  function changeRole(user, role) {
    if (busy || confirmation || role === user.role) return;
    setConfirmation({ user, role, kind: 'role' });
  }
  function changeStatus(user) {
    if (busy || confirmation) return;
    setConfirmation({ user, kind: 'status', isActive: !user.isActive });
  }
  function confirmChange() {
    if (!confirmation || lock.current) return;
    const { user, kind, role, isActive } = confirmation;
    const operation = kind === 'role'
      ? () => staffManagement.role(user.id, role)
      : () => staffManagement.status(user.id, isActive);
    const success = kind === 'role' ? 'Role updated.' : `${isActive ? 'Activate' : 'Deactivate'} completed.`;
    setConfirmation(null);
    void mutate(operation, success);
  }
  const confirmationTitle = confirmation?.kind === 'role' ? 'Confirm role change' : confirmation?.isActive ? 'Confirm activation' : 'Confirm deactivation';
  const rows = data?.items ?? [];
  const totalPages = Math.max(1, data?.pagination?.totalPages ?? 1);
  return <section className="staff-page" aria-labelledby="users-title">
    <header className="staff-heading"><div><h1 id="users-title">User Management</h1></div><button className="staff-primary" disabled={busy || loading} onClick={() => { setForm(blank); setErrors({}); setNotice(null); setCreating(true); }}>+ Create user</button></header>
    {notice && !creating && (notice.error ? <ErrorBanner title="Operation failed" message={notice.message} /> : <p className="staff-notice" role="status">{notice.message}</p>)}
    {confirmation && <Modal isOpen title={confirmationTitle} onClose={() => setConfirmation(null)} disableClose={busy}
      footer={<><button type="button" className="staff-secondary" onClick={() => setConfirmation(null)}>Cancel</button><button type="button" className={confirmation.kind === 'status' && !confirmation.isActive ? 'staff-danger' : 'staff-primary'} disabled={busy} onClick={confirmChange}>Confirm</button></>}>
      <p>{confirmation.kind === 'role' ? `Change ${confirmation.user.username} from ${confirmation.user.role} to ${confirmation.role}?` : `${confirmation.isActive ? 'Activate' : 'Deactivate'} account ${confirmation.user.username}?`}</p>
      <p className="staff-hint">This changes the account’s access permissions.</p>
    </Modal>}
    {creating && <FormDialog title="Create user" busy={busy} onClose={() => { setCreating(false); setForm(blank); setErrors({}); }}><form className="staff-form" onSubmit={create} noValidate>
      { [['username','Username','text'],['email','Email','email'],['fullName','Full name','text'],['password','Initial password','password']].map(([key,label,type]) => <label className="staff-field" key={key}>{label}<input type={type} autoComplete={key === 'password' ? 'new-password' : undefined} value={form[key]} disabled={busy} aria-invalid={Boolean(errors[key])} aria-describedby={errors[key] ? `n4-${key}` : undefined} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}/>{errors[key] && <small className="staff-error" id={`n4-${key}`}>{errors[key]}</small>}</label>)}
      <label className="staff-field">Role<select disabled={busy} value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>{roles.map(r => <option key={r}>{r}</option>)}</select></label>
      <label className="staff-checkbox"><input type="checkbox" disabled={busy} checked={form.isActive} onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))}/> Active account</label>
      <button type="submit" className="staff-primary" disabled={busy || loading}>{busy ? 'Saving…' : 'Create user'}</button>
    </form>{notice?.error && <ErrorBanner title="Operation failed" message={notice.message} />}</FormDialog>}
    <section className="staff-panel"><h2>User accounts</h2>
      <form className="staff-toolbar" onSubmit={e => { e.preventDefault(); setPage(1); setSearch(draft.trim()); }}>
        <label className="staff-field">Search users<input disabled={busy} placeholder="Name, username or email" maxLength={255} value={draft} onChange={e => setDraft(e.target.value)} /></label>
        <label className="staff-field">Role<select disabled={busy} value={roleFilter} onChange={e => { setPage(1); setRoleFilter(e.target.value); }}><option value="">All roles</option>{roles.map(r => <option key={r}>{r}</option>)}</select></label>
        <label className="staff-field">Status<select disabled={busy} value={statusFilter} onChange={e => { setPage(1); setStatusFilter(e.target.value); }}><option value="">All statuses</option><option value="active">Active accounts</option><option value="inactive">Inactive accounts</option></select></label>
        <button className="staff-secondary" type="submit" disabled={busy}>Search</button><button className="staff-secondary" type="button" disabled={busy || loading} onClick={reload}>Refresh</button>
      </form>{loading ? <SkeletonTable rows={5} cols={7} /> : error ? <ErrorBanner message={error} onRetry={reload} /> : !rows.length ? <EmptyState title="No user accounts" /> : <div className="staff-scroll"><table className="staff-table"><thead><tr>{['User ID','Full name','Username','Email','Role','Status','Actions'].map(h => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{rows.map(u => <tr key={u.id}><td className="staff-id">{u.id}</td><td>{u.fullName}</td><td>{u.username}</td><td>{u.email}</td><td><select aria-label={`Role for ${u.username}`} disabled={busy} value={u.role} onChange={e => changeRole(u,e.target.value)}>{roles.map(r => <option key={r}>{r}</option>)}</select></td><td><span className={`staff-status ${u.isActive ? 'is-ok' : 'is-muted'}`}>{u.isActive ? 'Active' : 'Inactive'}</span></td><td><button type="button" className="staff-secondary" disabled={busy} onClick={() => changeStatus(u)}>{u.isActive ? 'Deactivate' : 'Activate'}</button></td></tr>)}</tbody></table></div>}
      <nav className="staff-pager" aria-label="User pagination"><button disabled={busy || loading || page <= 1} onClick={() => setPage(p => p - 1)}>Previous</button><span>Page {page} / {totalPages}</span><button disabled={busy || loading || page >= totalPages} onClick={() => setPage(p => p + 1)}>Next</button></nav>
    </section>
  </section>;
}
