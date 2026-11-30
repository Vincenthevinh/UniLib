import React, { useState } from 'react';
import loans from '../../services/loans.js';
import useApi from '../../hooks/useApi.js';
import { formatDate } from './circulationUtils.js';
import '../../styles/staff.css';

// N1: adapt the existing W1 screen to the frozen barcode-based API.
export default function Return() {
  const [barcode, setBarcode] = useState('');
  const [condition, setCondition] = useState('Good');
  const [conditionNotes, setConditionNotes] = useState('');
  const { execute, reset, data: result, loading: busy, errorMessage } = useApi(loans.checkin);
  async function process(event) {
    event.preventDefault();
    if (!barcode.trim() || busy) return;
    if (!window.confirm(`Confirm return of ${barcode.trim()} with condition ${condition}?`)) return;
    reset();
    try { await execute(barcode.trim(), condition, conditionNotes.trim() || undefined); }
    catch { /* useApi exposes the centralized business error. */ }
  }
  const status = result?.copyStatus || result?.copy?.status;
  const hold = result?.hold;
  return <main className="staff-page" aria-labelledby="return-title">
    <header className="staff-heading"><div><p className="staff-eyebrow">SCR-08 · UC-08 · Librarian</p><h1 id="return-title">Circulation — Return</h1><p>Record a return and show the resulting copy or hold status.</p></div></header>
    <section className="staff-panel"><h2>Check in Book Copy</h2><form className="staff-form" onSubmit={process} aria-busy={busy}>
      <label className="staff-field">Copy barcode<input required disabled={busy} value={barcode} onChange={(e) => { setBarcode(e.target.value); reset(); }} placeholder="UNI-001-01" /></label>
      <label className="staff-field">Physical condition<select disabled={busy} value={condition} onChange={(e) => { setCondition(e.target.value); reset(); }}><option value="Good">Good / circulatable</option><option value="Damaged">Damaged</option><option value="Lost">Lost</option></select></label>
      <label className="staff-field">Condition notes (optional)<input disabled={busy} value={conditionNotes} onChange={(e) => { setConditionNotes(e.target.value); reset(); }} /></label>
      <button className="staff-primary" disabled={busy || !barcode.trim()} type="submit">{busy ? 'Processing…' : 'Confirm return'}</button>
    </form></section>
    {errorMessage && <p role="alert" className="staff-notice">{errorMessage}</p>}
    {result && <section className="staff-panel" aria-live="polite"><h2>Return recorded</h2>
      <p><strong>Copy status:</strong> {status || 'Unknown'}</p>
      {status === 'Reserved' && hold && <p><strong>Held for Reader:</strong> {hold.readerId || 'See Hold Shelf'}<br/><strong>Pickup until:</strong> {formatDate(hold.expiresAt)} (BR-08 · 72 hours)</p>}
      {status === 'Reserved' && !hold && <p>Copy is Reserved. See Hold Shelf for allocation details.</p>}
      {['Damaged', 'Lost'].includes(status) && <p>Non-circulating copy; check the reservation queue separately.</p>}
    </section>}
    <p className="staff-hint">Live mode sends the barcode directly to the circulation service; no catalog enumeration.</p>
  </main>;
}
