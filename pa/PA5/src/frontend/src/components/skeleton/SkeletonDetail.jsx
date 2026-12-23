import React from 'react';

export function SkeletonDetail({ label = 'Đang tải thông tin chi tiết' }) {
  return (
    <div
      className="skeleton-detail"
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={label}
    >
      <div className="skeleton-shape skeleton-detail-cover" aria-hidden="true" />
      <div className="skeleton-detail-content" aria-hidden="true">
        <span className="skeleton-shape skeleton-text-line skeleton-text-line--short" />
        <span className="skeleton-shape skeleton-detail-title" />
        <span className="skeleton-shape skeleton-text-line skeleton-text-line--medium" />
        <span className="skeleton-shape skeleton-text-line" />
        <span className="skeleton-shape skeleton-text-line skeleton-text-line--medium" />
      </div>
    </div>
  );
}
