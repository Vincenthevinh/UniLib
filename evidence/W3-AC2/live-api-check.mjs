const base = process.env.API_BASE_URL || 'http://127.0.0.1:4000';
const demoPassword = process.env.DEMO_PASSWORD;

if (!demoPassword) {
  throw new Error('DEMO_PASSWORD must be supplied through the environment; no credential is stored in this evidence script.');
}

async function request(path, options = {}) {
  const response = await fetch(base + path, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  const body = response.status === 204 ? null : await response.json();
  return { status: response.status, body };
}

async function login(username) {
  const result = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password: demoPassword }),
  });
  return { ...result, token: result.body?.token };
}

const auth = (token) => ({ Authorization: `Bearer ${token}` });
const health = await request('/api/health');
const reader1 = await login('reader1');
const reader4 = await login('reader4');
const reader6 = await login('reader6');
const reader5 = await login('reader5');
const librarian = await login('librarian1');
const catalog = await request('/api/books?page=2&pageSize=5&sort=year&available=true');
const firstBook = catalog.body.items[0];
const detail = await request(`/api/books/${firstBook.id}`);
const dashboard4Before = await request('/api/me/dashboard', { headers: auth(reader4.token) });
const dashboard1 = await request('/api/me/dashboard', { headers: auth(reader1.token) });
const reservations5 = await request('/api/reservations/me', { headers: auth(reader5.token) });
const unavailableCatalog = await request('/api/books?available=false&page=1&pageSize=100');
const unavailableBook = unavailableCatalog.body.items.find((item) => item.availableCopies === 0);
const reservations6Before = await request('/api/reservations/me', { headers: auth(reader6.token) });
const existingHold = reservations6Before.body.items.find((item) => ['Pending', 'Ready'].includes(item.status));
const createdHold = existingHold ? null : await request('/api/reservations', {
  method: 'POST', headers: auth(reader6.token), body: JSON.stringify({ titleId: unavailableBook.id }),
});
const reservationToCancel = existingHold || createdHold.body?.reservation;
const cancel = await request(`/api/reservations/${reservationToCancel.id}`, {
  method: 'DELETE', headers: auth(reader6.token),
});
const checkoutCopy = detail.body.copies.find((copy) => copy.status === 'Available');
const checkout = await request('/api/loans/checkout', {
  method: 'POST', headers: auth(librarian.token),
  body: JSON.stringify({ readerId: reader5.body.user.id, barcode: checkoutCopy.barcode }),
});
const dashboard5WithNewLoan = await request('/api/me/dashboard', { headers: auth(reader5.token) });
const checkoutLoanId = checkout.body?.loan?.id || checkout.body?.data?.loan?.id || checkout.body?.id || checkout.body?.data?.id;
const loanToRenew = dashboard5WithNewLoan.body.loans.find((loan) => loan.id === checkoutLoanId);
const renew = await request(`/api/loans/${loanToRenew.id}/renew`, {
  method: 'POST', headers: auth(reader5.token), body: JSON.stringify({}),
});
const dashboard5After = await request('/api/me/dashboard', { headers: auth(reader5.token) });
const availableBook = catalog.body.items.find((item) => item.id !== firstBook.id && item.availableCopies > 0) || firstBook;
const br05 = await request('/api/reservations', {
  method: 'POST', headers: auth(reader6.token), body: JSON.stringify({ titleId: availableBook.id }),
});
const overdueLoan = dashboard1.body.loans.find((loan) => loan.isOverdue);
const br04 = await request('/api/reservations', {
  method: 'POST', headers: auth(reader1.token), body: JSON.stringify({ titleId: unavailableBook.id }),
});

const output = {
  generatedAt: new Date().toISOString(),
  base,
  health,
  login: { reader1: reader1.status, reader4: reader4.status, reader6: reader6.status },
  catalog: { status: catalog.status, itemCount: catalog.body.items.length, pagination: catalog.body.pagination, firstBook },
  detail: { status: detail.status, id: detail.body.id, title: detail.body.title, availableCopies: detail.body.availableCopies, copyCount: detail.body.copies.length },
  dashboardBefore: { status: dashboard4Before.status, loanCount: dashboard4Before.body.loans.length, reservationCount: dashboard4Before.body.reservations.length, overdueCount: dashboard4Before.body.overdueCount, loanToRenew },
  cancel: { status: cancel.status, id: cancel.body?.id, reservationId: cancel.body?.reservationId, resultStatus: cancel.body?.status, owner: 'reader6' },
  checkout: { status: checkout.status, loanId: checkoutLoanId, barcode: checkoutCopy.barcode },
  renew: { status: renew.status, loanId: renew.body?.loanId, dueAt: renew.body?.dueAt, renewalsCount: renew.body?.renewalsCount, resultStatus: renew.body?.status },
  dashboardAfter: { status: dashboard5After.status, loan: dashboard5After.body.loans.find((loan) => loan.id === loanToRenew.id) },
  BR05: { status: br05.status, code: br05.body?.error?.code, message: br05.body?.error?.message, availableTitleId: availableBook.id },
  BR04: { status: br04.status, code: br04.body?.error?.code, message: br04.body?.error?.message, targetTitleId: unavailableBook.id },
};
console.log(JSON.stringify(output, null, 2));
