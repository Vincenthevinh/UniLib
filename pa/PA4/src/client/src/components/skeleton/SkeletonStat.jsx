import React from 'react';

export function SkeletonStat({ label = 'Đang tải số liệu' }) {
  return (
    <div
      className="skeleton-stat"
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={label}
    >
      <span className="skeleton-shape skeleton-stat-label" aria-hidden="true" />
      <span className="skeleton-shape skeleton-stat-value" aria-hidden="true" />
      <span className="skeleton-shape skeleton-stat-caption" aria-hidden="true" />
    </div>
  );
}
