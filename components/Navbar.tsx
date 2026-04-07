'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useCart } from '@/lib/store';
import { PRODUCTS } from '@/lib/data';

export default function Navbar() {
  const { count } = useCart();
  const [cartCount, setCartCount] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState<typeof PRODUCTS>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setCartCount(count()); }, [count]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (search.trim().length < 2) { setSearchResults([]); return; }
    const q = search.trim().toLowerCase();
    const results = PRODUCTS.filter(
      (p) => p.name.includes(q) || p.sub.includes(q) || p.desc.includes(q)
    ).slice(0, 5);
    setSearchResults(results);
  }, [search]);

  useEffect(() => {
    const handle = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchResults([]);
      }
    };
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, []);

  const isActive = (href: string) => pathname === href;

  const navLinks = [
    { href: '/products?cat=workwear', label: '👷 ביגוד עבודה' },
    { href: '/products?cat=branded', label: '🎨 ביגוד ממותג' },
    { href: '/products?cat=promo', label: '🎁 מוצרי פרסום' },
    { href: '/products?cat=safety', label: '🦺 ציוד בטיחות' },
    { href: '/about', label: '🏢 אודות' },
    { href: '/contact', label: '📞 צור קשר' },
  ];

  return (
    <>
      <nav
        className={`sticky top-0 z-50 transition-shadow duration-300 ${scrolled ? 'shadow-nav' : ''}`}
        style={{ background: 'var(--navy)' }}
      >
        {/* Top bar */}
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-3 py-3">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5 flex-shrink-0 group">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg transition-transform group-hover:scale-105"
                style={{ background: 'var(--gold)', color: 'var(--navy)' }}
              >
                PW
              </div>
              <div>
                <div className="text-white font-black text-xl leading-none tracking-tight">ProWear</div>
                <div className="text-white/50 text-[11px] font-normal tracking-wide">ביגוד תעסוקתי ומיתוג</div>
              </div>
            </Link>

            {/* Search */}
            <div ref={searchRef} className="flex-1 max-w-md relative hidden md:block mx-4">
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 text-sm">🔍</span>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && search.trim()) {
                      router.push(`/products?q=${encodeURIComponent(search.trim())}`);
                      setSearch('');
                      setSearchResults([]);
                    }
                  }}
                  placeholder="חיפוש מוצרים..."
                  className="w-full py-2.5 pr-4 pl-10 rounded-full text-sm text-white placeholder-white/40 outline-none transition-all"
                  style={{
                    background: 'rgba(255,255,255,0.09)',
                    border: '1.5px solid rgba(255,255,255,0.14)',
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.14)';
                    e.currentTarget.style.borderColor = 'var(--gold)';
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.09)';
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.14)';
                  }}
                />
              </div>
              {searchResults.length > 0 && (
                <div
                  className="absolute top-full mt-2 right-0 left-0 rounded-xl overflow-hidden shadow-card-hover"
                  style={{ background: 'white', zIndex: 100 }}
                >
                  {searchResults.map((p) => (
                    <Link
                      key={p.id}
                      href={`/product/${p.slug}`}
                      className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition-colors"
                      onClick={() => { setSearch(''); setSearchResults([]); }}
                    >
                      <span className="text-2xl">{p.emoji}</span>
                      <div>
                        <div className="text-sm font-semibold text-gray-800">{p.name}</div>
                        <div className="text-xs text-gray-400">{p.sub} · ₪{p.price}</div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 mr-auto">
              <Link
                href="/contact"
                className="hidden sm:flex items-center gap-1.5 text-white/75 hover:text-white text-sm font-medium transition-colors px-3 py-2 rounded-lg hover:bg-white/10"
              >
                📞 צור קשר
              </Link>
              <Link
                href="/cart"
                className="relative flex items-center gap-1.5 text-sm font-bold px-4 py-2.5 rounded-full transition-all"
                style={{ background: 'var(--gold)', color: 'var(--navy)' }}
              >
                🛒 עגלה
                {cartCount > 0 && (
                  <span
                    className="absolute -top-2 -left-2 w-5 h-5 rounded-full flex items-center justify-center text-xs font-black text-white"
                    style={{ background: 'var(--orange)' }}
                  >
                    {cartCount}
                  </span>
                )}
              </Link>
              <button
                className="md:hidden text-white p-2 rounded-lg hover:bg-white/10 transition-colors"
                onClick={() => setMenuOpen(!menuOpen)}
              >
                {menuOpen ? '✕' : '☰'}
              </button>
            </div>
          </div>
        </div>

        {/* Category strip */}
        <div style={{ background: 'rgba(255,255,255,0.06)', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6">
            <div className="flex cat-strip overflow-x-auto gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-sm font-medium whitespace-nowrap px-4 py-2.5 transition-all border-b-2 ${
                    isActive(link.href.split('?')[0])
                      ? 'text-[--gold] border-[--gold]'
                      : 'text-white/65 border-transparent hover:text-white hover:border-white/30'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden" style={{ background: 'var(--navy-light)', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
            <div className="p-4">
              <input
                type="text"
                placeholder="חיפוש מוצרים..."
                className="w-full py-2.5 px-4 rounded-full text-sm text-white placeholder-white/40 outline-none mb-3"
                style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)' }}
              />
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex items-center gap-2 text-white/80 hover:text-white py-3 border-b border-white/10 text-sm font-medium transition-colors"
                  onClick={() => setMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* WhatsApp float */}
      <a
        href="https://wa.me/972501234567?text=שלום, אני מעוניין במוצרים שלכם"
        target="_blank"
        rel="noopener noreferrer"
        className="wa-float"
        title="שלח לנו וואטסאפ"
      >
        💬
      </a>
    </>
  );
}
