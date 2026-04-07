'use client';
import { useEffect, useState } from 'react';

let toastFn: ((msg: string, type?: 'success' | 'error' | 'info') => void) | null = null;

export function showToast(msg: string, type: 'success' | 'error' | 'info' = 'success') {
  toastFn?.(msg, type);
}

export default function Toast() {
  const [toasts, setToasts] = useState<Array<{ id: number; msg: string; type: string }>>([]);

  useEffect(() => {
    toastFn = (msg, type = 'success') => {
      const id = Date.now();
      setToasts((prev) => [...prev, { id, msg, type }]);
      setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3000);
    };
    return () => { toastFn = null; };
  }, []);

  const colors: Record<string, string> = {
    success: 'var(--navy)',
    error: '#dc2626',
    info: 'var(--navy-mid)',
  };

  return (
    <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[9999] flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="toast-enter px-5 py-3 rounded-full text-white text-sm font-semibold shadow-card-hover whitespace-nowrap"
          style={{ background: colors[t.type] }}
        >
          {t.msg}
        </div>
      ))}
    </div>
  );
}
