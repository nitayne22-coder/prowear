'use client';
import { useState, useMemo, useEffect, Suspense } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import { CATEGORIES } from '@/lib/data';
import { useSearchParams } from 'next/navigation';
import type { Product } from '@/types';

function ProductsContent() {
  const searchParams = useSearchParams();
  const catParam = searchParams.get('cat') || 'all';
  const qParam = searchParams.get('q') || '';

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCat, setActiveCat] = useState(catParam);
  const [sort, setSort] = useState('');
  const [search, setSearch] = useState(qParam);

  useEffect(() => {
    setLoading(true);
    fetch('/api/products').then(r => r.json()).then(data => {
      setProducts(Array.isArray(data) ? data : []);
      setLoading(false);
    });
  }, []);

  const filtered = useMemo(() => {
    let list = [...products];
    if (activeCat !== 'all') list = list.filter(p => p.cat === activeCat);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(p => p.name.includes(q) || p.sub.includes(q) || p.description?.includes(q));
    }
    if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name, 'he'));
    else if (sort === 'rating') list.sort((a, b) => b.rating - a.rating);
    return list;
  }, [products, activeCat, sort, search]);

  return (
    <>
      <Navbar />
      <main className="max-w-[1320px] mx-auto px-4 sm:px-6 py-10">
        <div className="mb-8">
          <p className="text-xs font-bold tracking-widest uppercase mb-1" style={{ color: 'var(--gold)' }}>קטלוג מוצרים</p>
          <h1 className="text-3xl font-black" style={{ color: 'var(--navy)' }}>כל <span style={{ color: 'var(--gold)' }}>המוצרים</span></h1>
        </div>
        <div className="flex flex-wrap gap-3 mb-8 items-center">
          <div className="flex gap-2 flex-wrap">
            <button onClick={() => setActiveCat('all')}
              className="px-4 py-2 rounded-full text-sm font-semibold transition-all"
              style={activeCat === 'all' ? { background: 'var(--navy)', color: 'white' } : { background: 'white', color: '#4b5563' }}>
              הכל ({products.length})
            </button>
            {CATEGORIES.map(cat => (
              <button key={cat.id} onClick={() => setActiveCat(cat.id)}
                className="px-4 py-2 rounded-full text-sm font-semibold transition-all"
                style={activeCat === cat.id ? { background: 'var(--navy)', color: 'white' } : { background: 'white', color: '#4b5563' }}>
                {cat.emoji} {cat.label}
              </button>
            ))}
          </div>
          <div className="flex gap-2 mr-auto">
            <div className="relative">
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
              <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                placeholder="חיפוש..." className="bg-white pr-9 pl-4 py-2 rounded-full text-sm border border-gray-200 outline-none w-44 focus:border-[--navy]" />
            </div>
            <select value={sort} onChange={e => setSort(e.target.value)}
              className="bg-white px-4 py-2 rounded-full text-sm border border-gray-200 outline-none cursor-pointer">
              <option value="">מיין לפי...</option>
              <option value="price-asc">מחיר: נמוך לגבוה</option>
              <option value="price-desc">מחיר: גבוה לנמוך</option>
              <option value="name">שם א-ת</option>
              <option value="rating">דירוג גבוה</option>
            </select>
          </div>
        </div>
        <p className="text-sm text-gray-400 mb-5">{loading ? 'טוען...' : `${filtered.length} מוצרים`}</p>
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-card">
                <div className="skeleton h-52 w-full" />
                <div className="p-4"><div className="skeleton h-4 w-3/4 mb-2" /><div className="skeleton h-4 w-1/2" /></div>
              </div>
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {filtered.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">😕</div>
            <h3 className="text-xl font-bold text-gray-600 mb-2">לא נמצאו מוצרים</h3>
            <button onClick={() => { setActiveCat('all'); setSearch(''); }}
              className="px-6 py-2.5 rounded-full font-bold text-white text-sm mt-4"
              style={{ background: 'var(--navy)' }}>נקה סינון</button>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-gray-400">טוען...</div>}>
      <ProductsContent />
    </Suspense>
  );
}
