import React from 'react';
import StaffLayout from './StaffLayout.jsx';

const navigation = [
  { to: '/librarian/catalog', label: 'Book Catalog', code: 'SCR-03' },
  { to: '/librarian/copies', label: 'Copy Inventory', code: 'SCR-04' },
  { to: '/librarian/borrow', label: 'Borrow Book', code: 'SCR-07' },
  { to: '/librarian/return', label: 'Return Book', code: 'SCR-08' },
  { to: '/librarian/holds', label: 'Hold Shelf & Queue', code: 'SCR-10' },
  { to: '/librarian/overdue', label: 'Overdue Monitoring', code: 'SCR-12' },
];
export default function LibrarianLayout() {
  return <StaffLayout role="Librarian" title="Library Operations" subtitle="Library Operations" home="/librarian/catalog" navigation={navigation} navy />;
}
