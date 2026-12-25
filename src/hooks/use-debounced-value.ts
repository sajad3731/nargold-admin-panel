import { useEffect, useState } from 'react';

// ─────────────────────────────────────────────────────────────────────────────
// Trails a fast-changing value (typically a text input) by `delay` ms so it can
// be used as a query key without firing a request per keystroke.
// ─────────────────────────────────────────────────────────────────────────────

export const useDebouncedValue = <T>(value: T, delay = 400): T => {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);

  return debounced;
};
