'use client';

import { useEffect, useState } from 'react';
import { browserDemo, readDemo } from '@/lib/browser-demo';

export function useDemoRows<T>(key: string, initial: T[]) {
  const [rows, setRows] = useState<T[]>();
  useEffect(() => {
    if (!browserDemo) return;
    function refresh() {
      try { setRows(readDemo(key, initial)); }
      catch { setRows(initial); }
    }
    refresh();
    window.addEventListener('rocha-demo', refresh);
    window.addEventListener('storage', refresh);
    window.addEventListener('pageshow', refresh);
    return () => {
      window.removeEventListener('rocha-demo', refresh);
      window.removeEventListener('storage', refresh);
      window.removeEventListener('pageshow', refresh);
    };
  }, [key, initial]);
  return rows ?? initial;
}
