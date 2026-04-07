import Link from 'next/link';

export default function Footer() {
  return (
    <footer style={{ background: 'var(--navy)' }} className="text-white mt-20">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 pt-14 pb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2.5 mb-4">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg"
                style={{ background: 'var(--gold)', color: 'var(--navy)' }}
              >
                PW
              </div>
              <span className="font-black text-xl">ProWear</span>
            </div>
            <p className="text-white/55 text-sm leading-relaxed mb-5">
              ספק מוביל לביגוד תעסוקתי, ביגוד ממותג ומוצרי פרסום. שירות מקצועי לעסקים בישראל מאז 2008.
            </p>
            <div className="flex gap-2">
              {['📘', '📸', '💼', '📺'].map((icon, i) => (
                <div
                  key={i}
                  className="w-9 h-9 rounded-lg flex items-center justify-center cursor-pointer transition-all hover:scale-110"
                  style={{ background: 'rgba(255,255,255,0.1)' }}
                >
                  <span className="text-base">{icon}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-xs font-bold tracking-widest uppercase mb-4" style={{ color: 'var(--gold)' }}>
              קטגוריות
            </h4>
            {[
              { href: '/products?cat=workwear', label: 'ביגוד עבודה' },
              { href: '/products?cat=branded', label: 'ביגוד ממותג' },
              { href: '/products?cat=promo', label: 'מוצרי פרסום' },
              { href: '/products?cat=safety', label: 'ציוד בטיחות' },
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block text-white/55 hover:text-white text-sm mb-2.5 transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Services */}
          <div>
            <h4 className="text-xs font-bold tracking-widest uppercase mb-4" style={{ color: 'var(--gold)' }}>
              שירותים
            </h4>
            {['הדפסה דיגיטלית', 'רקמה', 'הדפס סיטו', 'עיצוב לוגו', 'משלוח מהיר'].map((s) => (
              <div key={s} className="text-white/55 text-sm mb-2.5">{s}</div>
            ))}
          </div>

          {/* Info */}
          <div>
            <h4 className="text-xs font-bold tracking-widest uppercase mb-4" style={{ color: 'var(--gold)' }}>
              מידע
            </h4>
            {[
              { href: '/about', label: 'אודות' },
              { href: '/contact', label: 'צור קשר' },
              { href: '#', label: 'מדיניות החזרות' },
              { href: '#', label: 'תנאי שימוש' },
              { href: '/admin', label: 'כניסה לניהול' },
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block text-white/55 hover:text-white text-sm mb-2.5 transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Bottom */}
        <div
          className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-white/35 text-xs"
          style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}
        >
          <span>© {new Date().getFullYear()} ProWear. כל הזכויות שמורות.</span>
          <div className="flex items-center gap-4">
            <span>🇮🇱 נבנה בישראל</span>
            <span>💳 תשלום מאובטח</span>
            <span>🚚 משלוח לכל הארץ</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
