import { useRef, useState } from 'react';
// Ref closes the same-tick gap before React commits disabled=true.
export function useDeskAction() {
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  async function run(action) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try { return await action(); }
    finally { lock.current = false; setBusy(false); }
  }
  return { busy, run };
}
