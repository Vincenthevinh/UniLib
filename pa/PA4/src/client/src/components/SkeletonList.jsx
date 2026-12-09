import React from 'react';
import { ErrorBanner } from './feedback/ErrorBanner';

export function SkeletonList({ rows = 4, label = 'Loading content' }) {
  return (
    <div
      className="skeleton-list"
      aria-live="polite"
      aria-busy="true"
      aria-label={label}
    >
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="skeleton-row" aria-hidden="true">
          <span className="skeleton-line skeleton-line--title" />
          <span className="skeleton-line skeleton-line--meta" />
        </div>
      ))}
    </div>
  );
}

export function NetworkErrorBanner({ message, onRetry, retrying = false }) {
  if (!message) return null;
  return <ErrorBanner message={message} onRetry={onRetry} retrying={retrying} />;
}