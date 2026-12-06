import React from 'react';

export function SkeletonTable({ rows = 5, cols = 4, label = 'Đang tải bảng dữ liệu' }) {
  const rowCount = Math.max(0, Number.isInteger(rows) ? rows : 5);
  const columnCount = Math.max(1, Number.isInteger(cols) ? cols : 4);

  return (
    <div
      className="skeleton-table-wrap"
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={label}
    >
      <table className="skeleton-table" aria-hidden="true">
        <thead>
          <tr>
            {Array.from({ length: columnCount }, (_, index) => (
              <th key={index}>
                <span className="skeleton-shape skeleton-table-cell" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rowCount }, (_, rowIndex) => (
            <tr key={rowIndex}>
              {Array.from({ length: columnCount }, (_, columnIndex) => (
                <td key={columnIndex}>
                  <span className="skeleton-shape skeleton-table-cell" />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
