import React from 'react';

export function SkeletonText({ lines = 3, label = 'Đang tải nội dung' }) {
  const lineCount = Math.max(1, Number.isInteger(lines) ? lines : 3);

  return (
    <div
      className="skeleton-stack"
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={label}
    >
      {Array.from({ length: lineCount }, (_, index) => (
        <span
          key={index}
          aria-hidden="true"
          className={`skeleton-shape skeleton-text-line${index === lineCount - 1 ? ' skeleton-text-line--short' : ''}`}
        />
      ))}
    </div>
  );
}
