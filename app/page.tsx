import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { CATEGORIES } from '@/lib/data';
import type { Product, Review } from '@/types';

export const revalidate = 60;

async function getFeatured(): Promise<Product[]> {
  const { data } = await supabaseAdmin
    .from('products').select('*').eq('active', true)
    .or('badge.not.is.null,orig_price.not.is.null')
    .order('created_at', { ascending: false }).limit(8);
  return (data as unknown as Product[]) ?? [];
}
async function getNewProducts(): Promise<Product[]> {
  const { data } = await supabaseAdmin
    .from('products').select('*').eq('active', true).eq('badge', 'חדש').limit(4);
  return (data as unknown as Product[]) ?? [];
}
async function getReviews(): Promise<Review[]> {
  const { data } = await supabaseAdmin
    .from('reviews').select('*').eq('visible', true).order('created_at', { ascending: false }).limit(3);
  return data ?? [];
}
async function getContent(): Promise<Record<string, string>> {
  const { data } = await supabaseAdmin.from('site_content').select('key,value');
  const map: Record<string, string> = {};
  (data ?? []).forEach((row: { key: string; value: string }) => { map[row.key] = row.value; });
  return map;
}

export default async function HomePage() {
  const [featured, newProducts, reviews, content] = await Promise.all([
    getFeatured(), getNewProducts(), getReviews(), getContent(),
  ]);
  const c = (key: string, fallback = '') => content[key] ?? fallback;

  return (
    <>
      <Navbar />
      <main>
        <section className="hero-gradient relative overflow-hidden">
          <div className="absolute top-0 left-0 w-96 h-96 rounded-full opacity-5 pointer-events-none" style={{ background: 'var(--gold)', transform: 'translate(-40%,-40%)' }} />
          <div className="absolute bottom-0 right-0 w-80 h-80 rounded-full opacity-5 pointer-events-none" style={{ background: 'var(--orange)', transform: 'translate(30%,40%)' }} />
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '32px 32px' }} />
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-16 lg:py-24 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div className="animate-fade-up">
                <div className="inline-flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-full mb-6 tracking-wider" style={{ background: 'rgba(200,146,26,0.18)', color: 'var(--gold-light)', border: '1px solid rgba(200,146,26,0.3)' }}>
                  {c('hero_badge', '✨ ספק ביגוד תעסוקתי מוביל בישראל')}
                </div>
                <h1 className="text-4xl lg:text-6xl font-black text-white leading-[1.1] mb-5">
                  {c('hero_title_line1', 'ביגוד מקצועי')}<br />
                  <span style={{ color: 'var(--gold)' }}>{c('hero_title_line2', 'עם המיתוג שלך')}</span>
                </h1>
                <p className="text-white/70 text-lg leading-relaxed mb-8 max-w-lg">
                  {c('hero_subtitle', 'הדפסה, רקמה והתאמה אישית לביגוד עבודה, חולצות ממותגות ומוצרי פרסום. מינימום נמוך, איכות גבוהה, משלוח מהיר לכל הארץ.')}
                </p>
                <div className="flex flex-wrap gap-3 mb-10">
                  <Link href="/products" className="inline-flex items-center gap-2 font-bold text-base px-7 py-3.5 rounded-full transition-all hover:scale-105 btn-pulse" style={{ background: 'var(--gold)', color: 'var(--navy)' }}>🛍️ לקניות עכשיו</Link>
                  <Link href="/contact" className="inline-flex items-center gap-2 font-bold text-base px-7 py-3.5 rounded-full text-white transition-all hover:bg-white/10" style={{ border: '1.5px solid rgba(255,255,255,0.3)' }}>📋 קבל הצעת מחיר</Link>
                </div>
                <div className="flex gap-8" style={{ borderTop: '1px solid rgba(255,255,255,0.12)', paddingTop: 24 }}>
                  {[{ num: '2,500+', label: 'לקוחות עסקיים' }, { num: '15K+', label: 'מוצרים שסופקו' }, { num: '48h', label: 'זמן אספקה מהיר' }, { num: '100%', label: 'שביעות רצון' }].map(s => (
                    <div key={s.label} className="text-center">
                      <div className="text-2xl font-black" style={{ color: 'var(--gold)' }}>{s.num}</div>
                      <div className="text-white/45 text-xs mt-0.5">{s.label}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 stagger">
                {CATEGORIES.map(cat => (
                  <Link key={cat.id} href={`/products?cat=${cat.id}`} className="glass animate-fade-up rounded-2xl p-5 text-center cursor-pointer transition-all hover:scale-105 hover:bg-white/[0.15] group">
                    <div className="text-4xl mb-3 group-hover:scale-110 transition-transform inline-block">{cat.emoji}</div>
                    <div className="text-white font-bold text-sm mb-1">{cat.label}</div>
                    <div className="text-white/40 text-xs">{cat.count}+ מוצרים</div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white border-b border-gray-100">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-4">
            <div className="flex flex-wrap items-center justify-center gap-6 lg:gap-12 text-sm text-gray-500 font-medium">
              {[{ icon: '🚚', text: 'משלוח חינם מ-₪500' }, { icon: '🎨', text: 'עיצוב לוגו חינם' }, { icon: '✅', text: 'אחריות מלאה' }, { icon: '📦', text: 'אספקה תוך 48-72h' }, { icon: '💰', text: 'הנחות כמות' }, { icon: '🔒', text: 'תשלום מאובטח' }].map(item => (
                <div key={item.text} className="flex items-center gap-2"><span>{item.icon}</span><span>{item.text}</span></div>
              ))}
            </div>
          </div>
        </section>

        <section className="max-w-[1320px] mx-auto px-4 sm:px-6 py-16">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-xs font-bold tracking-widest uppercase mb-2" style={{ color: 'var(--gold)' }}>קטגוריות</p>
              <h2 className="text-3xl font-black" style={{ color: 'var(--navy)' }}>כל מה שהעסק שלך <span style={{ color: 'var(--gold)' }}>צריך</span></h2>
            </div>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {CATEGORIES.map(cat => (
              <Link key={cat.id} href={`/products?cat=${cat.id}`} className="group">
                <div className="bg-white rounded-2xl p-6 text-center shadow-card hover:shadow-card-hover transition-all duration-300 hover:-translate-y-1.5 relative overflow-hidden cursor-pointer">
                  <div className="absolute top-0 inset-x-0 h-1 transition-transform duration-300 scale-x-0 group-hover:scale-x-100 origin-right" style={{ background: 'linear-gradient(90deg,var(--navy),var(--gold))' }} />
                  <div className="text-5xl mb-4 group-hover:scale-110 transition-transform duration-300 inline-block">{cat.emoji}</div>
                  <h3 className="font-black text-base mb-2" style={{ color: 'var(--navy)' }}>{cat.label}</h3>
                  <span className="text-xs font-bold px-3 py-1 rounded-full" style={{ background: 'var(--gold-pale)', color: 'var(--gold)' }}>{cat.count}+ מוצרים</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {featured.length > 0 && (
          <section className="py-16" style={{ background: '#f0f4f8' }}>
            <div className="max-w-[1320px] mx-auto px-4 sm:px-6">
              <div className="flex items-end justify-between mb-8">
                <div>
                  <p className="text-xs font-bold tracking-widest uppercase mb-2" style={{ color: 'var(--gold)' }}>מוצרים מובילים</p>
                  <h2 className="text-3xl font-black" style={{ color: 'var(--navy)' }}>הנמכרים <span style={{ color: 'var(--gold)' }}>ביותר</span></h2>
                </div>
                <Link href="/products" className="text-sm font-bold" style={{ color: 'var(--navy-mid)' }}>לכל המוצרים ←</Link>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                {featured.map(p => <ProductCard key={p.id} product={p} />)}
              </div>
            </div>
          </section>
        )}

        <section className="max-w-[1320px] mx-auto px-4 sm:px-6 py-16">
          <div className="rounded-3xl p-10 lg:p-14 overflow-hidden relative" style={{ background: 'linear-gradient(135deg,var(--navy) 0%,var(--navy-light) 60%,#1e4d7b 100%)' }}>
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
              <div>
                <p className="text-xs font-bold tracking-widest uppercase mb-3" style={{ color: 'var(--gold)' }}>שירות מיתוג מלא</p>
                <h2 className="text-3xl lg:text-4xl font-black text-white mb-4 leading-tight">{c('branding_title', 'רוצה את הלוגו שלך על כל דבר?')}</h2>
                <p className="text-white/65 text-base leading-relaxed mb-6">{c('branding_subtitle', 'הדפסה דיגיטלית, רקמה, הדפס סיטו – אנו מציעים את כל שיטות המיתוג.')}</p>
                <div className="flex flex-wrap gap-3">
                  <Link href="/contact" className="inline-flex items-center gap-2 font-bold px-7 py-3.5 rounded-full transition-all hover:scale-105" style={{ background: 'var(--gold)', color: 'var(--navy)' }}>📋 קבל הצעת מחיר</Link>
                  <a href={`https://wa.me/${c('whatsapp_number', '972501234567')}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-bold px-7 py-3.5 rounded-full" style={{ background: '#25d366', color: 'white' }}>💬 וואטסאפ</a>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {[{ icon: '🖨️', title: 'הדפסה דיגיטלית', desc: 'עד אינסוף צבעים' }, { icon: '🧵', title: 'רקמה', desc: 'מראה יוקרתי' }, { icon: '📋', title: 'הדפס סיטו', desc: 'להזמנות גדולות' }, { icon: '🎨', title: 'עיצוב חינם', desc: 'צוות מעצבים' }].map(item => (
                  <div key={item.title} className="glass rounded-xl p-4">
                    <div className="text-2xl mb-2">{item.icon}</div>
                    <div className="text-white font-bold text-sm mb-1">{item.title}</div>
                    <div className="text-white/50 text-xs">{item.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {newProducts.length > 0 && (
          <section className="max-w-[1320px] mx-auto px-4 sm:px-6 pb-16">
            <div className="flex items-end justify-between mb-8">
              <div>
                <p className="text-xs font-bold tracking-widest uppercase mb-2" style={{ color: '#059669' }}>חדש בחנות</p>
                <h2 className="text-3xl font-black" style={{ color: 'var(--navy)' }}>מוצרים <span style={{ color: '#059669' }}>חדשים</span></h2>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
              {newProducts.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        )}

        {reviews.length > 0 && (
          <section className="py-16 bg-white">
            <div className="max-w-[1320px] mx-auto px-4 sm:px-6">
              <div className="text-center mb-10">
                <p className="text-xs font-bold tracking-widest uppercase mb-2" style={{ color: 'var(--gold)' }}>לקוחות מספרים</p>
                <h2 className="text-3xl font-black" style={{ color: 'var(--navy)' }}>הלקוחות שלנו <span style={{ color: 'var(--gold)' }}>מרוצים</span></h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {reviews.map(r => (
                  <div key={r.id} className="bg-gray-50 rounded-2xl p-6 shadow-card">
                    <div className="mb-3" style={{ color: 'var(--gold)', fontSize: 18 }}>{'★'.repeat(r.rating)}</div>
                    <p className="text-gray-700 text-sm leading-relaxed mb-4">"{r.text}"</p>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full flex items-center justify-center font-black text-sm text-white" style={{ background: 'var(--navy)' }}>{r.reviewer_name[0]}</div>
                      <div>
                        <div className="font-bold text-sm" style={{ color: 'var(--navy)' }}>{r.reviewer_name}</div>
                        {r.company && <div className="text-xs text-gray-400">{r.company}</div>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
