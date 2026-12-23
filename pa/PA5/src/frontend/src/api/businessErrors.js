// W2 frozen API contract §4. Legacy aliases are retained for W1 mock compatibility.
export const ERROR_MESSAGES = Object.freeze({
  VALIDATION_ERROR: 'Please correct the required or invalid fields and try again.',
  INVALID_CREDENTIALS: 'Invalid username/email or password.',
  UNAUTHORIZED: 'Session expired or missing. Sign in again.',
  FORBIDDEN: 'Your account does not have permission for this operation.',
  ACCOUNT_INACTIVE: 'This account is inactive. Contact an Administrator.',
  READER_INACTIVE: 'Reader account is inactive. Ask an Administrator to reactivate it.',
  NOT_FOUND: 'The requested record was not found. Refresh the list and check the ID.',
  ISBN_DUPLICATE: 'ISBN already exists. Check the catalog before creating another Book Title.',
  DUPLICATE_ISBN: 'ISBN already exists. Check the catalog before creating another Book Title.',
  BARCODE_DUPLICATE: 'This barcode is already assigned to another copy.',
  DUPLICATE_BARCODE: 'This barcode is already assigned to another copy.',
  TITLE_IN_USE: 'BR-09: This title still has physical copies or active reservations and cannot be deleted.',
  COPY_IN_USE: 'This copy is Borrowed or Reserved and cannot be modified or decommissioned.',
  COPY_HAS_HISTORY: 'BR-09: This copy has circulation history and cannot be deleted.',
  COPY_NOT_AVAILABLE: 'This copy is not Available. Refresh its status before retrying.',
  COPY_NOT_BORROWED: 'This copy is not currently borrowed. Verify its barcode and status.',
  LOAN_ALREADY_RETURNED: 'This loan has already been returned. Refresh the record.',
  HOLD_NOT_ELIGIBLE: 'BR-08: This hold belongs to another Reader or its 72-hour pickup window has expired.',
  RESERVATION_NOT_ACTIVE: 'This Reservation is no longer active. Refresh the queue.',
  LOAN_LIMIT_EXCEEDED: 'BR-01: Reader has reached 3 active loans. Return a copy before borrowing.',
  LOAN_LIMIT_REACHED: 'BR-01: Reader has reached 3 active loans. Return a copy before borrowing.',
  LOAN_LIMIT: 'BR-01: Reader has reached 3 active loans. Return a copy before borrowing.',
  RENEWAL_LIMIT_EXCEEDED: 'BR-03: Each loan may be renewed only once for 14 additional days.',
  OVERDUE_RENEWAL_DENIED: 'BR-03: An overdue loan cannot be renewed.',
  PENDING_RESERVATION_EXISTS: 'BR-03: Another Reader is waiting for this title. Renewal is unavailable.',
  RENEWAL_NOT_ALLOWED: 'BR-03: This loan does not meet the renewal requirements.',
  READER_OVERDUE: 'BR-04: Reader has an overdue loan. Return overdue copies before borrowing or reserving.',
  READER_HAS_OVERDUE: 'BR-04: Reader has an overdue loan. Return overdue copies before borrowing or reserving.',
  COPY_AVAILABLE: 'BR-05: At least one copy is available. Borrow it instead of placing a hold.',
  TITLE_ALREADY_BORROWED: 'This Reader already has an active Loan for the selected title.',
  RESERVATION_LIMIT: 'BR-06: Maximum two active Reservations. Cancel an existing reservation first.',
  RESERVATION_DUPLICATE: 'An active Reservation for this title already exists.',
  NO_CIRCULATING_COPY: 'No circulating copy exists for this title.',
  UNAUTHENTICATED: 'Session expired or missing. Sign in again.',
  DUPLICATE_RESOURCE: 'This record already exists. Check the existing username or email before retrying.',
  SERVICE_UNAVAILABLE: 'The service is temporarily unavailable. Try again later.',
  USER_EXISTS: 'This username or email already exists. Check the user list.',
  USERNAME_DUPLICATE: 'This username already exists. Choose a different username.',
  EMAIL_DUPLICATE: 'This email address is already in use.',
  INVALID_ROLE: 'Select an approved role.',
  INVALID_PASSWORD: 'Enter a password meeting the required length.',
  INVALID_EMAIL: 'Enter a valid email address.',
  INVALID_STATUS: 'Select a valid account status.',
  INVALID_YEAR: 'Enter a valid publication year.',
  INVALID_COPY_STATUS: 'Select a valid Book Copy status.',
  CONCURRENT_MODIFICATION: 'The record changed while processing. Refresh and retry.',
  NETWORK_ERROR: 'Cannot reach the API. Check the backend connection and retry.',
  INVALID_RESPONSE: 'Unexpected API response. Contact the development team.',
  REQUEST_FAILED: 'Request failed. Please retry.',
});

export function businessErrorMessage(error) {
  const code = String(error?.code || error?.error?.code || '');
  const status = error?.status;
  if (Object.hasOwn(ERROR_MESSAGES, code)) return ERROR_MESSAGES[code];
  if (code.endsWith('_NOT_FOUND') || status === 404) return ERROR_MESSAGES.NOT_FOUND;
  if (status === 401) return ERROR_MESSAGES.UNAUTHORIZED;
  if (status === 403) return ERROR_MESSAGES.FORBIDDEN;
  if (status === 400) return ERROR_MESSAGES.VALIDATION_ERROR;
  if (status === 409) return 'Record conflict. Refresh the data before retrying.';
  if (status === 422) return 'Business rule violation. Check eligibility and retry.';
  // Never expose raw server errors, stack traces, or internal data to the UI.
  return ERROR_MESSAGES.REQUEST_FAILED;
}

export function formatBusinessError(error) {
  const code = String(error?.code || error?.error?.code || (error?.status ? `HTTP_${error.status}` : 'REQUEST_FAILED'));
  return `${code}: ${businessErrorMessage(error)}`;
}
