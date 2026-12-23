import React, { useEffect, useRef } from 'react';
import { formatBusinessError } from '../../api/businessErrors.js';
import { catalogError } from './catalogValidation.js';
import './n2-catalog.css';
import { SkeletonTable, ErrorBanner } from '../../components';

export const errorText = (error, resource) => catalogError(error, resource)?.message || formatBusinessError(error);

// A1-W2 shared skeleton, available on main since A1 integration.
export function N2SkeletonTable({ columns, rows = 5 }) {
  return <SkeletonTable rows={rows} cols={columns.length} label="Loading records" />;
}

export function Notice({ notice, onDismiss }) {
  if (!notice) return null;
  return <div className={`n2-toast n2-toast--${notice.type}`} role={notice.type === 'error' ? 'alert' : 'status'}>
    <span>{notice.message}</span><button className="staff-secondary" type="button" onClick={onDismiss} aria-label="Dismiss notification">×</button>
  </div>;
}

export function LoadError({ message, onRetry }) {
  return <ErrorBanner message={message} onRetry={onRetry} />;
}

export function PageControls({ pagination, page, onPage, busy }) {
  const pages = Math.max(1, pagination?.totalPages ?? 1);
  return <nav className="staff-pager" aria-label="Pagination">
    <span>{pagination?.total ?? 0} records · Page {page} of {pages}</span>
    <button className="staff-secondary" type="button" disabled={busy || page <= 1} onClick={() => onPage(page - 1)}>Previous</button>
    <button className="staff-secondary" type="button" disabled={busy || page >= pages} onClick={() => onPage(page + 1)}>Next</button>
  </nav>;
}

export function Field({ name, label, value, onChange, error, type = 'text', required = false, ...rest }) {
  const id = React.useId();
  return <label className="staff-field" htmlFor={id}>{label}{required ? ' *' : ''}
    <input {...rest} id={id} name={name} type={type} value={value ?? ''} onChange={(event) => onChange(name, event.target.value)} required={required}
      aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined}/>
    {error && <small className="staff-error" id={`${id}-error`}>{error}</small>}
  </label>;
}

// Native modal provides focus containment and background inertness; prevent dismissal while saving.
export function FormDialog({ title, onClose, busy, children }) {
  const ref = useRef(null);
  const heading = React.useId();
  useEffect(() => {
    const dialog = ref.current;
    const previous = document.activeElement;
    if (dialog && !dialog.open) dialog.showModal();
    return () => { if (dialog?.open) dialog.close(); if (previous?.isConnected) previous.focus(); };
  }, []);
  return <dialog ref={ref} className="n2-dialog" aria-labelledby={heading} onCancel={(event) => { event.preventDefault(); if (!busy) onClose(); }}>
    <header className="n2-dialog-header"><h2 id={heading}>{title}</h2><button type="button" className="staff-secondary" disabled={busy} onClick={onClose}>Close</button></header>
    {children}
  </dialog>;
}
