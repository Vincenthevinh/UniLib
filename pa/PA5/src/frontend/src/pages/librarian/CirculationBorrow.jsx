import React, { useState } from 'react';
import { SkeletonDetail } from '../../components/skeleton/index.js';
import { circulationDesk } from '../../services/circulationDesk.js';
import { validReaderId, validBarcode, deskError, errorCode, readerCard, unwrap, formatDeskDate } from './n3Rules.js';
import { useDeskAction } from './useDeskAction.js';
import '../../styles/staff.css';
import './n3-circulation.css';

export default function CirculationBorrow() {
  const [readerId, setReaderId] = useState('');
  const [barcode, setBarcode] = useState('');
  const [card, setCard] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState('');
  const [phase, setPhase] = useState('');
  const { busy, run } = useDeskAction();
  function lookup(event) {
    event.preventDefault();
    if (busy) return;
    const id = readerId.trim();
    if (!validReaderId(id)) { setError('Reader ID phải là UUID hợp lệ.'); return; }
    void run(async () => {
      setPhase('reader'); setCard(null); setReceipt(null); setError('');
      try { setCard(readerCard(await circulationDesk.overdue(), id)); }
      catch (err) { setError(deskError(err)); }
      finally { setPhase(''); }
    });
  }
  function checkout(event) {
    event.preventDefault();
    if (busy) return;
    const id = readerId.trim();
    const code = barcode.trim();
    if (!card || card.id !== id || !validReaderId(id) || !validBarcode(code) || card.overdue > 0 || card.limitReached) return;
    void run(async () => {
      setPhase('checkout'); setError(''); setReceipt(null);
      try {
        setReceipt(unwrap(await circulationDesk.checkout(id, code)));
        setBarcode('');
      } catch (err) {
        setError(deskError(err));
        if (errorCode(err) === 'LOAN_LIMIT_EXCEEDED') setCard((old) => ({ ...old, limitReached: true }));
        if (errorCode(err) === 'READER_OVERDUE') setCard((old) => ({ ...old, overdue: Math.max(1, old.overdue), overdueChanged: true }));
      } finally { setPhase(''); }
    });
  }
  const blocked = Boolean(card && (card.overdue > 0 || card.limitReached));
  return <section className="staff-page n3-desk" aria-labelledby="borrow-title">
    <header className="staff-heading"><div><h1 id="borrow-title">Circulation — Borrow</h1></div></header>
    <div className="staff-desk-grid"><section className="staff-panel"><h2>Reader lookup</h2>
      <form onSubmit={lookup} className="staff-form">
        <label className="staff-field">Reader ID (UUID)<input required disabled={busy} value={readerId} onChange={(e) => { setReaderId(e.target.value); setCard(null); setReceipt(null); setError(''); }} /></label>
        <button type="submit" className="staff-secondary" disabled={busy || !validReaderId(readerId)}>{phase === 'reader' ? 'Checking…' : 'Check reader'}</button>
      </form>
      {!card && !phase && <p className="staff-hint">Enter a reader UUID to check overdue loans.</p>}
      {phase === 'reader' && <SkeletonDetail label="Đang tải thẻ bạn đọc" />}
      {card && <section className="n3-reader" aria-label="Reader card"><h3>Reader card</h3><p><strong>ID:</strong> {card.id}</p>
        <p><strong>Name:</strong> {card.name || 'Chưa có API tra cứu hồ sơ'}</p>
        <p><strong>Active loans:</strong> {card.limitReached ? '≥ 3 (backend xác nhận)' : 'Chưa có dữ liệu từ API'}</p>
        <p><strong>Overdue:</strong> {card.overdueChanged ? 'Ít nhất 1' : card.overdue}</p>
        {card.overdueLoans.length > 0 && <ul>{card.overdueLoans.map((loan, index) => <li key={loan.id ?? index}>{loan.title} · Hạn trả: {formatDeskDate(loan.dueAt)}</li>)}</ul>}
        <p className="staff-hint">Danh sách quá hạn không xác nhận hồ sơ hoặc hạn mức. Checkout kiểm tra lại các quy tắc trên server.</p>
        {card.overdue > 0 && <p role="alert" className="n3-error">BR-04: Bạn đọc có sách quá hạn. Không được mượn thêm.</p>}
      </section>}
    </section>
    <section className="staff-panel"><h2>Book copy</h2><form className="staff-form" onSubmit={checkout} aria-busy={phase === 'checkout'}>
      <label className="staff-field">Copy barcode<input required disabled={busy || !card || blocked} value={barcode} onChange={(e) => setBarcode(e.target.value)} /></label>
      <p className="staff-hint">Copy availability and borrowing eligibility are verified when checkout is submitted.</p>
      <button type="submit" className="staff-primary" disabled={busy || !card || blocked || !validBarcode(barcode)}>{phase === 'checkout' ? 'Processing…' : 'Confirm checkout'}</button>
    </form></section></div>
    {error && <p role="alert" className="n3-error">{error}</p>}
    {phase === 'checkout' && <SkeletonDetail label="Đang xử lý mượn sách" />}
    {!receipt && <section className="staff-panel"><h2>Loan summary</h2><div className="staff-receipt-grid"><div><span>Reader</span><strong>{card?.id ?? 'Not checked'}</strong></div><div><span>Copy barcode</span><strong>{barcode.trim() || 'Not entered'}</strong></div><div><span>Loan period (BR-02)</span><strong>14 days</strong></div><div><span>Due date</span><strong>Confirmed by server after checkout</strong></div></div></section>}
    {receipt && <section className="staff-panel" role="status"><h2>Checkout successful</h2><p>Loan ID: {receipt.loanId ?? receipt.id}</p><p>Barcode: {receipt.copy?.barcode ?? '—'}</p><p><strong>Due date (BR-02): {formatDeskDate(receipt.dueAt ?? receipt.dueDate)}</strong></p>{receipt.fulfilledReservation && <p>Ready hold fulfilled.</p>}</section>}
  </section>;
}
