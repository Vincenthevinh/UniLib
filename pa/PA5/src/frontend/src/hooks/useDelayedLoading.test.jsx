import React from 'react';
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useDelayedLoading } from './useDelayedLoading';

describe('useDelayedLoading', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('is hidden when loading is false initially', () => {
    const { result } = renderHook(() => useDelayedLoading(false));

    expect(result.current).toBe(false);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('does not show a skeleton for a request that finishes before the delay', () => {
    const { result, rerender } = renderHook(({ loading }) => useDelayedLoading(loading), {
      initialProps: { loading: true },
    });

    act(() => {
      vi.advanceTimersByTime(199);
    });
    expect(result.current).toBe(false);

    rerender({ loading: false });
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current).toBe(false);
  });

  it('shows a skeleton once a request exceeds the delay', () => {
    const { result } = renderHook(() => useDelayedLoading(true));

    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(result.current).toBe(true);
  });

  it('keeps the skeleton visible when loading continues beyond minShow', () => {
    const { result } = renderHook(() => useDelayedLoading(true));

    act(() => vi.advanceTimersByTime(200 + 300 + 1000));

    expect(result.current).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('keeps a visible skeleton for at least minShow after loading ends', () => {
    const { result, rerender } = renderHook(({ loading }) => useDelayedLoading(loading), {
      initialProps: { loading: true },
    });

    act(() => {
      vi.advanceTimersByTime(200);
    });
    rerender({ loading: false });

    act(() => {
      vi.advanceTimersByTime(299);
    });
    expect(result.current).toBe(true);

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current).toBe(false);
  });

  it('cleans up pending timers when unmounted', () => {
    const { unmount } = renderHook(() => useDelayedLoading(true));
    const clearTimeoutSpy = vi.spyOn(window, 'clearTimeout');

    unmount();

    expect(clearTimeoutSpy).toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
    clearTimeoutSpy.mockRestore();
  });

  it('cancels a pending hide when loading starts again', () => {
    const { result, rerender } = renderHook(({ loading }) => useDelayedLoading(loading), {
      initialProps: { loading: true },
    });

    act(() => {
      vi.advanceTimersByTime(200);
    });
    rerender({ loading: false });

    act(() => {
      vi.advanceTimersByTime(150);
    });
    rerender({ loading: true });

    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(result.current).toBe(true);

    rerender({ loading: false });
    act(() => {
      vi.advanceTimersByTime(49);
    });
    expect(result.current).toBe(true);

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current).toBe(false);
  });

  it('restarts the delay as loading changes repeatedly before becoming visible', () => {
    const { result, rerender } = renderHook(({ loading }) => useDelayedLoading(loading), {
      initialProps: { loading: true },
    });

    act(() => {
      vi.advanceTimersByTime(100);
    });
    rerender({ loading: false });

    act(() => {
      vi.advanceTimersByTime(50);
    });
    rerender({ loading: true });

    act(() => {
      vi.advanceTimersByTime(199);
    });
    expect(result.current).toBe(false);

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current).toBe(true);
  });

  it('handles multiple loading cycles without stale timers', () => {
    const { result, rerender } = renderHook(({ loading }) => useDelayedLoading(loading), {
      initialProps: { loading: false },
    });

    for (let cycle = 0; cycle < 3; cycle += 1) {
      rerender({ loading: true });
      act(() => vi.advanceTimersByTime(200));
      expect(result.current).toBe(true);
      rerender({ loading: false });
      act(() => vi.advanceTimersByTime(300));
      expect(result.current).toBe(false);
      expect(vi.getTimerCount()).toBe(0);
    }
  });
});
