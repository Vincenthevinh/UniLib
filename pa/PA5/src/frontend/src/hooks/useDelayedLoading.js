import { useEffect, useRef, useState } from 'react';

export function useDelayedLoading(loading, { delay = 200, minShow = 300 } = {}) {
  const [visible, setVisible] = useState(false);
  const visibleRef = useRef(false);
  const shownAtRef = useRef(0);

  useEffect(() => {
    let timer;

    if (loading) {
      if (!visibleRef.current) {
        timer = window.setTimeout(() => {
          visibleRef.current = true;
          shownAtRef.current = Date.now();
          setVisible(true);
        }, delay);
      }
    } else if (visibleRef.current) {
      const remaining = Math.max(0, minShow - (Date.now() - shownAtRef.current));
      timer = window.setTimeout(() => {
        visibleRef.current = false;
        setVisible(false);
      }, remaining);
    }

    return () => {
      if (timer !== undefined) {
        window.clearTimeout(timer);
      }
    };
  }, [loading, delay, minShow]);

  return visible;
}
