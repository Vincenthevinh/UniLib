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
    <header className="staff-heading"><div><h1 id="return-title">Circulation — Return</h1></div></header>
    <form onSubmit={submit} aria-busy={busy}><div className="staff-desk-grid"><section className="staff-panel"><h2>Check in Book Copy</h2>
      <label className="staff-field">Copy barcode<input required disabled={busy} value={barcode} onChange={(e) => { setBarcode(e.target.value); setReceipt(null); setError(''); }} /></label>
      <p className="staff-hint">Enter the borrowed copy barcode; the server identifies the active loan on return.</p>
      </section><section className="staff-panel"><h2>Loan information</h2><div className="staff-receipt-grid"><div><span>Copy barcode</span><strong>{barcode.trim() || 'Not entered'}</strong></div><div><span>Loan details</span><strong>{receipt ? (receipt.loanId ?? receipt.id ?? '—') : 'Confirmed on return'}</strong></div></div></section></div>
      <section className="staff-panel"><h2>Condition assessment</h2><fieldset className="staff-condition"><legend>Physical condition</legend>{['Good', 'Damaged', 'Lost'].map(value => <label key={value} className={condition === value ? 'is-selected' : ''}><input type="radio" name="condition" value={value} checked={condition === value} disabled={busy} onChange={() => setCondition(value)} />{value}</label>)}</fieldset>
      <label className="staff-field">Condition notes<textarea disabled={busy} value={notes} onChange={(e) => setNotes(e.target.value)} /></label>
      <button type="submit" className="staff-primary" disabled={busy || !validBarcode(barcode)}>{busy ? 'Processing…' : 'Confirm return'}</button>
    </section></form>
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
