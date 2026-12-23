export const validReaderId = (value) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value.trim());
export const validBarcode = (value) => Boolean(value.trim()) && value.trim().length <= 80;
export const unwrap = (value) => value?.data ?? value;
export const errorCode = (err) => err?.code ?? err?.error?.code ?? 'REQUEST_FAILED';
const messages = {
  LOAN_LIMIT_EXCEEDED: 'BR-01: Bạn đọc đã đủ 3 lượt mượn đang hoạt động. Cần trả sách trước khi mượn thêm.',
  READER_OVERDUE: 'BR-04: Bạn đọc có sách quá hạn. Cần trả sách quá hạn trước khi mượn.',
  READER_INACTIVE: 'Tài khoản bạn đọc không hoạt động hoặc không có quyền mượn.',
  READER_NOT_FOUND: 'Không tìm thấy bạn đọc. Kiểm tra Reader ID.',
  COPY_NOT_FOUND: 'Không tìm thấy mã vạch bản sao.',
  COPY_NOT_AVAILABLE: 'Bản sao không Available hoặc đang có lượt mượn. Hãy kiểm tra trạng thái.',
  HOLD_NOT_ELIGIBLE: 'BR-08: Bản sao giữ cho bạn đọc khác hoặc đã hết hạn nhận.',
  HOLD_NOT_FOUND: 'Không tìm thấy lượt giữ chỗ Ready hợp lệ.',
  COPY_NOT_BORROWED: 'Bản sao không đang được mượn hoặc đã trả.',
  LOAN_ALREADY_RETURNED: 'Lượt mượn này đã được trả.',
  VALIDATION_ERROR: 'Kiểm tra Reader ID, barcode và dữ liệu nhập.',
  UNAUTHORIZED: 'Phiên đăng nhập hết hạn. Đăng nhập lại.',
  FORBIDDEN: 'Tài khoản không có quyền thực hiện thao tác này.',
  NETWORK_ERROR: 'Mất kết nối. Kiểm tra trạng thái giao dịch với thủ thư trước khi gửi lại.',
  LIVE_API_REQUIRED: 'Cần đặt VITE_USE_MOCK=false và kết nối backend thật.',
};
export function deskError(err) {
  const code = errorCode(err);
  return `${code}: ${messages[code] ?? err?.message ?? 'Không thể thực hiện yêu cầu. Kiểm tra kết nối và trạng thái giao dịch.'}`;
}
export function readerCard(response, readerId) {
  const result = unwrap(response);
  if (!Array.isArray(result?.items)) throw new Error('Invalid overdue response');
  const items = result.items.filter((row) => String(row.readerId ?? row.reader?.id).toLowerCase() === readerId.toLowerCase());
  return { id: readerId, name: items[0]?.readerName ?? items[0]?.reader?.fullName ?? null, overdue: items.length, activeLoans: null, overdueLoans: items.map((row) => ({ id: row.loanId ?? row.id, title: row.bookTitle ?? row.title?.title ?? row.barcode ?? row.copy?.barcode ?? '—', dueAt: row.dueAt ?? row.dueDate })) };
}
export function formatDeskDate(value) {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? date.toLocaleString('vi-VN') : 'Chưa có dữ liệu';
}
