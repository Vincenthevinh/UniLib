import React, { useState } from 'react';
import loans from '../../services/loans.js';
import useApi from '../../hooks/useApi.js';
import { formatDate } from './circulationUtils.js';
import '../../styles/staff.css';

// N1 compatibility wiring: the frozen contract removed circulation/eligibility.
// N3 owns the final circulation screen UX and end-to-end validation.
export default function Borrow() {
  const [readerId, setReaderId] = useState('');
  const [barcode, setBarcode] = useState('');
  const { execute, reset, data: receipt, loading: busy, errorMessage } = useApi(loans.checkout);
  async function checkout(event) {
    event.preventDefault();
    if (!readerId.trim() || !barcode.trim() || busy) return;
    if (!window.confirm(`Confirm checkout of ${barcode.trim()} to Reader ${readerId.trim()}?`)) return;
    reset();
    try { await execute(readerId.trim(), barcode.trim()); }
    catch { /* useApi exposes the centralized business error. */ }
  }
  return <main className="staff-page" aria-labelledby="borrow-title">
    <header className="staff-heading"><div><p className="staff-eyebrow">SCR-07 · UC-07 · Librarian</p><h1 id="borrow-title">Circulation — Borrow</h1><p>Enter the Reader and physical Copy barcode. The server checks eligibility.</p></div></header>
    <section className="staff-panel"><h2>Checkout request</h2><form className="staff-form" onSubmit={checkout} aria-busy={busy}>
      <label className="staff-field">Reader ID (UUID)<input required disabled={busy} value={readerId} onChange={(e) => { setReaderId(e.target.value); reset(); }} placeholder="Reader UUID" /></label>
      <label className="staff-field">Copy barcode<input required disabled={busy} value={barcode} onChange={(e) => { setBarcode(e.target.value); reset(); }} placeholder="UNI-001-01" /></label>
      <button className="staff-primary" type="submit" disabled={busy || !readerId.trim() || !barcode.trim()}>{busy ? 'Processing…' : 'Complete checkout'}</button>
    </form></section>
    {errorMessage && <p role="alert" className="staff-notice">{errorMessage}</p>}
    {receipt && <section className="staff-panel" aria-live="polite"><h2>Loan created</h2><p>Loan ID: {receipt.loanId || receipt.id}</p><p>Due date (BR-02): <strong>{formatDate(receipt.dueAt || receipt.dueDate)}</strong></p></section>}
    <p className="staff-hint">The backend validates BR-01, BR-04 and held-copy eligibility atomically. No client-side eligibility endpoint is used.</p>
  </main>;
}
