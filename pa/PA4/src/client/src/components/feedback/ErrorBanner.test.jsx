import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ErrorBanner } from './ErrorBanner';

describe('ErrorBanner', () => {
  it('calls the retry callback when Thử lại is clicked', () => {
    const onRetry = vi.fn();
    render(<ErrorBanner message="Request failed" onRetry={onRetry} />);

    fireEvent.click(screen.getByRole('button', { name: 'Thử lại' }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('does not render a retry button without a callback', () => {
    render(<ErrorBanner message="Request failed" />);

    expect(screen.queryByRole('button', { name: 'Thử lại' })).not.toBeInTheDocument();
  });
});
