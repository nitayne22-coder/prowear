'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useCart } from '@/lib/store';
import type { Product } from '@/types';
import { useState } from 'react';

interface Props { product: Product; }

export default function ProductCard({ product: p }: Props) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    addItem({
      id: p.id, name: p.name, price: p.price, emoji: p.emoji,
      size: (p.sizes ?? [])[0] ?? '', colorName: (p.color_names ?? [])[0] ?? '',
      color: (p.colors ?? [])[0] ?? '', branding: '', qty: 1,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  return (
    <Link href={`/product/${p.slug}`} className="group block">
      <article className="prod-card-hover bg-white rounded-2xl overflow-hidden shadow-card cursor-pointer">
        <div className="relative h-52 flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#f1f5f9 0%,#e2e8f0 100%)' }}>
          {p.badge && (
            <span className="absolute top-3 right-3 text-white text-[11px] font-bold px-2.5 py-1 rounded-full z-10"
              style={{ background: p.badge === 'חדש' ? '#059669' : 'var(--orange)' }}>{p.badge}</span>
          )}
          {p.orig_price && (
            <span className="absolute top-3 left-3 text-white text-[11px] font-bold px-2 py-0.5 rounded-full"
              style={{ background: 'var(--navy)' }}>
              -{Math.round((1 - p.price / p.orig_price) * 100)}%
            </span>
          )}
          {p.image_url ? (
            <Image src={p.image_url} alt={p.name} fill className="object-cover" sizes="(max-width:768px) 50vw,25vw" />
          ) : (
            <span className="transition-transform duration-300 group-hover:scale-110 block select-none" style={{ fontSize: 72 }}>{p.emoji}</span>
          )}
        </div>
        <div className="p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wide mb-1" style={{ color: 'var(--gold)' }}>{p.sub}</div>
          <h3 className="font-bold text-[15px] text-gray-800 mb-1 leading-snug group-hover:text-[--navy] transition-colors">{p.name}</h3>
          <div className="flex gap-1.5 mb-3">
            {(p.colors ?? []).slice(0, 5).map((c, i) => (
              <div key={i} className="w-3.5 h-3.5 rounded-full border border-white ring-1 ring-gray-200"
                style={{ background: c }} title={(p.color_names ?? [])[i]} />
            ))}
            {(p.colors ?? []).length > 5 && <span className="text-[11px] text-gray-400 self-center">+{p.colors.length - 5}</span>}
          </div>
          <div className="flex items-center gap-1.5 mb-3">
            <span className="text-xs" style={{ color: 'var(--gold)' }}>{'★'.repeat(Math.floor(p.rating))}</span>
            <span className="text-xs font-semibold text-gray-600">{p.rating}</span>
            <span className="text-xs text-gray-400">({p.review_count})</span>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xl font-black" style={{ color: 'var(--navy)' }}>₪{p.price}</span>
              {p.orig_price && <span className="text-sm text-gray-400 line-through mr-1.5">₪{p.orig_price}</span>}
            </div>
            <button onClick={handleAdd}
              className="text-sm font-bold px-3.5 py-2 rounded-xl transition-all"
              style={{ background: added ? '#059669' : 'var(--navy)', color: 'white', transform: added ? 'scale(0.95)' : 'scale(1)' }}>
              {added ? '✓ נוסף' : '+ הוסף'}
            </button>
          </div>
        </div>
      </article>
    </Link>
  );
}
