import React from 'react';

export function SkeletonCard({ label = 'Đang tải thẻ nội dung' }) {
  return (
    <div
      className="skeleton-card"
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={label}
    >
      <div className="skeleton-shape skeleton-card-image" aria-hidden="true" />
      <div className="skeleton-card-content" aria-hidden="true">
        <span className="skeleton-shape skeleton-text-line skeleton-text-line--short" />
        <span className="skeleton-shape skeleton-text-line" />
        <span className="skeleton-shape skeleton-text-line skeleton-text-line--medium" />
      </div>
    </div>
  );
}
