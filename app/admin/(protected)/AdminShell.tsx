'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

const NAV = [
  { href: '/admin', label: 'דשבורד', icon: '📊', exact: true },
  { href: '/admin/products', label: 'מוצרים', icon: '📦' },
  { href: '/admin/reviews', label: 'ביקורות', icon: '⭐' },
  { href: '/admin/inquiries', label: 'פניות', icon: '💬' },
  { href: '/admin/content', label: 'תוכן', icon: '✏️' },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  const logout = async () => {
    setLoggingOut(true);
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
  };

  return (
    <div className="flex min-h-screen" style={{ background: '#f4f6f9' }}>
      {/* ── Sidebar (desktop) ── */}
      <aside
        className="w-60 flex-shrink-0 hidden md:flex flex-col sticky top-0 h-screen"
        style={{ background: 'var(--navy)' }}
      >
        {/* Logo */}
        <div className="px-5 py-5 border-b border-white/10 flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-base flex-shrink-0"
            style={{ background: 'var(--gold)', color: 'var(--navy)' }}
          >
            PW
          </div>
          <div>
            <p className="text-white font-black text-sm leading-tight">ProWear</p>
            <p className="text-white/40 text-[11px]">ממשק ניהול</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-3">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-5 py-3 text-sm font-medium transition-all ${
                isActive(item.href, item.exact)
                  ? 'bg-white/15 text-white border-r-2 border-[--gold]'
                  : 'text-white/55 hover:bg-white/08 hover:text-white'
              }`}
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Bottom links */}
        <div className="p-4 border-t border-white/10 flex flex-col gap-1">
          <Link
            href="/"
            className="flex items-center gap-2 text-white/50 hover:text-white text-xs font-medium px-2 py-2 rounded-lg hover:bg-white/08 transition-all"
          >
            <span>🌐</span> צפה באתר
          </Link>
          <button
            onClick={logout}
            disabled={loggingOut}
            className="flex items-center gap-2 text-white/50 hover:text-red-400 text-xs font-medium px-2 py-2 rounded-lg hover:bg-white/08 transition-all w-full text-right"
          >
            <span>🚪</span> {loggingOut ? 'יוצא...' : 'התנתק'}
          </button>
        </div>
      </aside>

      {/* ── Content ── */}
      <main className="flex-1 overflow-auto pb-20 md:pb-0">
        {children}
      </main>

      {/* ── Mobile bottom nav ── */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-50 flex border-t border-white/10"
        style={{ background: 'var(--navy)' }}
      >
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex-1 flex flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium transition-colors ${
              isActive(item.href, item.exact) ? 'text-[--gold]' : 'text-white/45'
            }`}
          >
            <span className="text-lg">{item.icon}</span>
            {item.label}
          </Link>
        ))}
        <button
          onClick={logout}
          className="flex-1 flex flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium text-white/45"
        >
          <span className="text-lg">🚪</span>יציאה
        </button>
      </nav>
    </div>
  );
}
