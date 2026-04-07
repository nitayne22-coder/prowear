'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { Product } from '@/types';

export default function ProductsClient({ initialProducts }: { initialProducts: Product[] }) {
  const [products, setProducts] = useState(initialProducts);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState<string | null>(null);
  const router = useRouter();

  const filtered = products.filter(p =>
    p.name.includes(filter) || p.sub.includes(filter) || p.cat.includes(filter)
  );

  const toggleActive = async (p: Product) => {
    setLoading(p.id);
    await fetch(`/api/products/${p.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active: !p.active }),
    });
    setProducts(prev => prev.map(x => x.id === p.id ? { ...x, active: !x.active } : x));
    setLoading(null);
  };

  const deleteProduct = async (p: Product) => {
    if (!confirm(`מחק את "${p.name}"? (יוסתר מהאתר)`)) return;
    setLoading(p.id);
    await fetch(`/api/products/${p.id}`, { method: 'DELETE' });
    setProducts(prev => prev.filter(x => x.id !== p.id));
    setLoading(null);
    router.refresh();
  };

  const catLabel: Record<string, string> = {
    workwear: 'ביגוד עבודה', branded: 'ביגוד ממותג',
    promo: 'מוצרי פרסום', safety: 'ציוד בטיחות',
  };

  return (
    <>
      {/* Filter */}
      <div className="flex items-center gap-3 mb-4">
        <div className="relative flex-1 max-w-sm">
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
          <input
            type="text"
            value={filter}
            onChange={e => setFilter(e.target.value)}
            placeholder="חיפוש מוצרים..."
            className="w-full bg-white pr-9 pl-4 py-2.5 rounded-xl text-sm border border-gray-200 outline-none focus:border-[--navy]"
          />
        </div>
        <span className="text-sm text-gray-400">{filtered.length} תוצאות</span>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-card overflow-hidden">
        {filtered.length === 0 ? (
          <div className="text-center py-14 text-gray-400">
            <div className="text-4xl mb-3">📦</div>
            <p>לא נמצאו מוצרים</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right min-w-[640px]">
              <thead>
                <tr style={{ background: '#f8fafc' }}>
                  {['מוצר', 'קטגוריה', 'מחיר', 'סטטוס', 'פעולות'].map(h => (
                    <th key={h} className="px-5 py-3 text-xs font-bold text-gray-400 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(p => (
                  <tr key={p.id} className={`border-t border-gray-50 transition-colors ${loading === p.id ? 'opacity-50' : 'hover:bg-gray-50'}`}>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{p.emoji}</span>
                        <div>
                          <p className="font-bold text-sm text-gray-800">{p.name}</p>
                          <p className="text-xs text-gray-400 mt-0.5">/{p.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-sm text-gray-500">{catLabel[p.cat] ?? p.cat}</td>
                    <td className="px-5 py-3.5">
                      <span className="font-black text-sm" style={{ color: 'var(--navy)' }}>₪{p.price}</span>
                      {p.orig_price && <span className="text-xs text-gray-400 line-through mr-1.5">₪{p.orig_price}</span>}
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        onClick={() => toggleActive(p)}
                        disabled={loading === p.id}
                        className="text-xs font-bold px-2.5 py-1 rounded-full cursor-pointer transition-opacity"
                        style={p.active
                          ? { background: '#d1fae5', color: '#065f46' }
                          : { background: '#fee2e2', color: '#991b1b' }
                        }
                      >
                        {p.active ? '✓ פעיל' : '✗ מוסתר'}
                      </button>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <Link
                          href={`/admin/products/${p.id}`}
                          className="text-xs font-bold text-blue-600 hover:underline"
                        >
                          ✏️ עריכה
                        </Link>
                        <button
                          onClick={() => deleteProduct(p)}
                          disabled={loading === p.id}
                          className="text-xs font-bold text-red-400 hover:text-red-600 transition-colors"
                        >
                          🗑️ מחק
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
