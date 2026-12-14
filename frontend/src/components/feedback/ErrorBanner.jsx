import React from 'react';
import { Button } from '../Button';

export function ErrorBanner({
  title = 'Không thể tải dữ liệu',
  message = 'Đã xảy ra lỗi. Vui lòng thử lại.',
  onRetry,
  retrying = false,
  className = '',
}) {
  return (
    <div
      className={`ui-error-banner ${className}`.trim()}
      role="alert"
      aria-busy={retrying}
    >
      <div className="ui-error-banner-copy">
        {title && <strong>{title}</strong>}
        <span>{message}</span>
      </div>
      {typeof onRetry === 'function' && (
        <Button
          type="button"
          variant="secondary"
          disabled={retrying}
          onClick={onRetry}
        >
          {retrying ? 'Đang thử lại...' : 'Thử lại'}
        </Button>
      )}
    </div>
  );
}
