import React, { useState } from 'react';
import { SkeletonDetail } from '../../components/skeleton/index.js';
import { circulationDesk } from '../../services/circulationDesk.js';
import { validBarcode, deskError, unwrap, formatDeskDate } from './n3Rules.js';
import { useDeskAction } from './useDeskAction.js';
import '../../styles/staff.css';
import './n3-circulation.css';

export default function CirculationReturn() {
  const [barcode, setBarcode] = useState('');
  const [condition, setCondition] = useState('Good');
  const [notes, setNotes] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState('');
  const { busy, run } = useDeskAction();
  function submit(event) {
    event.preventDefault();
    if (busy || !validBarcode(barcode)) return;
    const code = barcode.trim();
    void run(async () => {
      setError(''); setReceipt(null);
      try {
        setReceipt(unwrap(await circulationDesk.checkin(code, condition, notes.trim())));
        setBarcode(''); setNotes(''); setCondition('Good');
      } catch (err) { setError(deskError(err)); }
    });
  }
  const status = receipt?.copyStatus ?? receipt?.copy?.status;
  return <section className="staff-page n3-desk" aria-labelledby="return-title">
    <header className="staff-heading"><div><p className="staff-eyebrow">SCR-08 · UC-08 · Librarian</p><h1 id="return-title">Circulation — Return</h1></div></header>
    <section className="staff-panel"><h2>Check in Book Copy</h2><form onSubmit={submit} className="staff-form" aria-busy={busy}>
      <label className="staff-field">Copy barcode<input required disabled={busy} value={barcode} onChange={(e) => setBarcode(e.target.value)} /></label>
      <label className="staff-field">Physical condition<select disabled={busy} value={condition} onChange={(e) => setCondition(e.target.value)}><option value="Good">Good</option><option value="Damaged">Damaged</option><option value="Lost">Lost</option></select></label>
      <label className="staff-field">Condition notes<textarea disabled={busy} value={notes} onChange={(e) => setNotes(e.target.value)} /></label>
      <button type="submit" className="staff-primary" disabled={busy || !validBarcode(barcode)}>{busy ? 'Processing…' : 'Confirm return'}</button>
    </form></section>
    {error && <p role="alert" className="n3-error">{error}</p>}
    {busy && <SkeletonDetail label="Đang xử lý trả sách" />}
    {receipt && <section role="status" className="staff-panel"><h2>Return successful</h2><p>Loan ID: {receipt.loanId ?? receipt.id}</p><p>Returned at: {formatDeskDate(receipt.returnedAt ?? receipt.returnDate)}</p><p><strong>Copy status:</strong> {status ?? 'Chưa có dữ liệu'}</p>
      {status === 'Reserved' && receipt.hold && <div className="n3-hold"><strong>Đã chuyển vào Hold Shelf cho {receipt.hold.reader?.fullName ?? receipt.hold.readerId ?? 'bạn đọc (ID chưa được trả về)'}</strong><p>Hạn nhận (BR-08): {formatDeskDate(receipt.hold.expiresAt)}</p></div>}
      {status === 'Reserved' && !receipt.hold && <p>Đã Reserved; phản hồi chưa có thông tin hold. Kiểm tra Hold Shelf.</p>}
      {status === 'Available' && <p>Đưa bản sao về kệ lưu thông.</p>}
      {['Damaged', 'Lost'].includes(status) && <p>Bản sao không được đưa vào Hold Shelf.</p>}
    </section>}
  </section>;
}
