import { useEffect } from 'react';

/** Mount-only external resource hook; components never call useEffect directly. */
export function useMountEffect(callback: () => void | (() => void)): void {
  useEffect(callback, []);
}
