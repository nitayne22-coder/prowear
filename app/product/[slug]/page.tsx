'use client';
import { notFound, useRouter } from 'next/navigation';
import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import { useCart } from '@/lib/store';
import { showToast } from '@/components/Toast';
import type { Product, BulkPrice } from '@/types';

export default function ProductDetailPage({ params }: { params: { slug: string } }) {
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();
  const router = useRouter();

  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState(0);
  const [qty, setQty] = useState(1);
  const [branding, setBranding] = useState('');
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoName, setLogoName] = useState('');
  const [addedToCart, setAddedToCart] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch(`/api/products?all=0`)
      .then(r => r.json())
      .then((data: Product[]) => {
        const found = data.find(p => p.slug === params.slug);
        if (!found) { setLoading(false); return; }
        setProduct(found);
        setSelectedSize((found.sizes ?? [])[0] ?? '');
        setRelated(data.filter(p => p.cat === found.cat && p.id !== found.id).slice(0, 4));
        setLoading(false);
      });
  }, [params.slug]);

  if (loading) return (
    <>
      <Navbar />
      <div className="max-w-[1320px] mx-auto px-4 py-20 text-center text-gray-400">⏳ טוען מוצר...</div>
      <Footer />
    </>
  );

  if (!product) notFound();

  const effectivePrice = () => {
    if (!product.bulk_prices?.length) return product.price;
    for (const bp of [...product.bulk_prices].reverse()) {
      const min = parseInt(String(bp.qty).split('–')[0].replace(/\D/g, ''));
      if (qty >= min) return bp.price;
    }
    return product.price;
  };

  const price = effectivePrice();
  const totalPrice = price * qty;

  const handleAdd = () => {
    addItem({ id: product.id, name: product.name, price, emoji: product.emoji, size: selectedSize, colorName: (product.color_names ?? [])[selectedColor] ?? '', color: (product.colors ?? [])[selectedColor] ?? '', branding, qty });
    setAddedToCart(true);
    showToast(`✅ ${product.name} נוסף לעגלה`);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const handleBuyNow = () => {
    addItem({ id: product.id, name: product.name, price, emoji: product.emoji, size: selectedSize, colorName: (product.color_names ?? [])[selectedColor] ?? '', color: (product.colors ?? [])[selectedColor] ?? '', branding, qty });
    router.push('/cart');
  };

  const handleLogo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoName(file.name);
    const reader = new FileReader();
    reader.onload = ev => setLogoPreview(ev.target?.result as string);
    reader.readAsDataURL(file);
    showToast('✅ הקובץ הועלה: ' + file.name);
  };

  return (
    <>
      <Navbar />
      <main className="max-w-[1320px] mx-auto px-4 sm:px-6 py-8">
        <nav className="flex items-center gap-2 text-sm text-gray-400 mb-8">
          <Link href="/" className="hover:text-gray-600 transition-colors">בית</Link>
          <span>/</span>
          <Link href="/products" className="hover:text-gray-600 transition-colors">מוצרים</Link>
          <span>/</span>
          <Link href={`/products?cat=${product.cat}`} className="hover:text-gray-600 transition-colors">{product.sub}</Link>
          <span>/</span>
          <span className="text-gray-700 font-medium">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          {/* Image */}
          <div>
            <div className="rounded-3xl flex items-center justify-center mb-4 relative overflow-hidden" style={{ height: 460, background: 'linear-gradient(135deg,#f1f5f9 0%,#e2e8f0 100%)' }}>
              {product.badge && (
                <span className="absolute top-5 right-5 text-white text-xs font-black px-3 py-1.5 rounded-full z-10"
                  style={{ background: product.badge === 'חדש' ? '#059669' : 'var(--orange)' }}>{product.badge}</span>
              )}
              {product.image_url ? (
                <Image src={product.image_url} alt={product.name} fill className="object-contain p-8" sizes="(max-width:768px) 100vw,50vw" />
              ) : (
                <span style={{ fontSize: 160 }}>{product.emoji}</span>
              )}
            </div>
            <div className="flex gap-2 flex-wrap">
              {(product.colors ?? []).map((c, i) => (
                <button key={i} onClick={() => setSelectedColor(i)} title={(product.color_names ?? [])[i]}
                  className="w-10 h-10 rounded-full transition-all"
                  style={{ background: c, border: selectedColor === i ? '3px solid var(--navy)' : '2px solid #e5e7eb', boxShadow: selectedColor === i ? '0 0 0 2px white, 0 0 0 4px var(--navy)' : 'none' }} />
              ))}
            </div>
            {(product.color_names ?? []).length > 0 && (
              <p className="text-xs text-gray-400 mt-2">צבע נבחר: <strong className="text-gray-700">{(product.color_names ?? [])[selectedColor]}</strong></p>
            )}
          </div>

          {/* Details */}
          <div>
            <p className="text-xs font-bold tracking-widest uppercase mb-2" style={{ color: 'var(--gold)' }}>{product.sub}</p>
            <h1 className="text-3xl font-black mb-3" style={{ color: 'var(--navy)' }}>{product.name}</h1>
            <div className="flex items-center gap-3 mb-5">
              <div className="flex">
                {[...Array(5)].map((_, i) => <span key={i} style={{ color: i < Math.floor(product.rating) ? 'var(--gold)' : '#e5e7eb', fontSize: 18 }}>★</span>)}
              </div>
              <span className="font-bold text-sm">{product.rating}</span>
              <span className="text-gray-400 text-sm">({product.review_count} ביקורות)</span>
            </div>

            <div className="flex items-baseline gap-3 mb-2">
              <span className="text-4xl font-black" style={{ color: 'var(--navy)' }}>₪{price}</span>
              {product.orig_price && price === product.price && <span className="text-xl text-gray-400 line-through">₪{product.orig_price}</span>}
              <span className="text-sm text-gray-500">לפריט</span>
            </div>

            {(product.bulk_prices ?? []).length > 0 && (
              <div className="rounded-xl p-4 mb-5" style={{ background: 'var(--gold-pale)', border: '1px solid rgba(200,146,26,0.2)' }}>
                <p className="font-bold text-sm mb-2" style={{ color: 'var(--navy)' }}>💰 הנחות כמות:</p>
                <div className="grid grid-cols-2 gap-1">
                  {(product.bulk_prices as BulkPrice[]).map((bp, i) => (
                    <div key={i} className="flex justify-between text-sm">
                      <span className="text-gray-600">{bp.qty} יח'</span>
                      <span className="font-bold" style={{ color: 'var(--orange)' }}>₪{bp.price}/יח'</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Sizes */}
            {(product.sizes ?? []).length > 0 && (
              <div className="mb-4">
                <p className="text-sm font-bold text-gray-700 mb-2">מידה: <span style={{ color: 'var(--navy)' }}>{selectedSize}</span></p>
                <div className="flex gap-2 flex-wrap">
                  {(product.sizes ?? []).map(s => (
                    <button key={s} onClick={() => setSelectedSize(s)}
                      className="w-12 h-12 rounded-xl text-sm font-bold transition-all"
                      style={selectedSize === s ? { background: 'var(--navy)', color: 'white', border: '2px solid var(--navy)' } : { background: 'white', color: '#4b5563', border: '1.5px solid #e5e7eb' }}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Qty */}
            <div className="flex items-center gap-4 mb-5">
              <p className="text-sm font-bold text-gray-700">כמות:</p>
              <div className="flex items-center rounded-xl overflow-hidden" style={{ border: '1.5px solid #e5e7eb' }}>
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-10 h-10 flex items-center justify-center text-xl font-medium hover:bg-gray-100 transition-colors" style={{ color: 'var(--navy)' }}>−</button>
                <span className="w-12 text-center font-black text-base">{qty}</span>
                <button onClick={() => setQty(qty + 1)} className="w-10 h-10 flex items-center justify-center text-xl font-medium hover:bg-gray-100 transition-colors" style={{ color: 'var(--navy)' }}>+</button>
              </div>
              <span className="text-sm text-gray-500">סה"כ: <strong className="text-xl font-black" style={{ color: 'var(--navy)' }}>₪{totalPrice}</strong></span>
            </div>

            {/* Branding */}
            {product.brandable && (
              <div className="rounded-xl p-5 mb-5" style={{ background: 'var(--gold-pale)', border: '1px solid rgba(200,146,26,0.2)' }}>
                <h3 className="font-bold text-sm mb-3" style={{ color: 'var(--navy)' }}>🎨 אפשרויות מיתוג</h3>
                <div className="grid grid-cols-2 gap-2 mb-3">
                  {['הדפסה דיגיטלית', 'רקמה', 'הדפס סיטו', 'ללא מיתוג'].map(opt => (
                    <button key={opt} onClick={() => setBranding(opt)}
                      className="py-2.5 px-3 rounded-xl text-xs font-bold transition-all text-center"
                      style={branding === opt ? { background: 'var(--gold)', color: 'var(--navy)', border: '1.5px solid var(--gold)' } : { background: 'white', color: '#4b5563', border: '1.5px solid #e5e7eb' }}>
                      {opt}
                    </button>
                  ))}
                </div>
                <div onClick={() => fileRef.current?.click()}
                  className="rounded-xl p-4 text-center cursor-pointer transition-all hover:opacity-80"
                  style={{ border: '2px dashed #d1a64a', background: 'rgba(255,255,255,0.6)' }}>
                  {logoPreview ? (
                    <div>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={logoPreview} alt="logo preview" className="max-h-16 mx-auto mb-1" />
                      <p className="text-xs text-gray-500">{logoName}</p>
                    </div>
                  ) : (
                    <><div className="text-2xl mb-1">📁</div><p className="text-xs font-semibold text-gray-600">לחץ להעלאת לוגו</p><p className="text-[10px] text-gray-400 mt-0.5">PNG, JPG, PDF, AI, EPS</p></>
                  )}
                </div>
                <input ref={fileRef} type="file" className="hidden" accept="image/*,.pdf,.ai,.eps" onChange={handleLogo} />
              </div>
            )}

            {/* CTAs */}
            <div className="flex gap-3">
              <button onClick={handleAdd} className="flex-1 py-4 rounded-2xl font-black text-base text-white transition-all hover:brightness-110"
                style={{ background: addedToCart ? '#059669' : 'var(--navy)', transform: addedToCart ? 'scale(0.98)' : 'scale(1)' }}>
                {addedToCart ? '✓ נוסף לעגלה!' : '🛒 הוסף לעגלה'}
              </button>
              <button onClick={handleBuyNow} className="flex-1 py-4 rounded-2xl font-black text-base transition-all hover:brightness-105"
                style={{ background: 'var(--gold)', color: 'var(--navy)' }}>⚡ קנה עכשיו</button>
              <a href={`https://wa.me/972501234567?text=שלום, אני מעוניין ב${encodeURIComponent(product.name)}`} target="_blank" rel="noopener noreferrer"
                className="py-4 px-5 rounded-2xl font-black text-base text-white transition-all hover:brightness-110"
                style={{ background: '#25d366' }}>💬</a>
            </div>

            {/* Features */}
            {(product.features ?? []).length > 0 && (
              <div className="mt-6 pt-5" style={{ borderTop: '1px solid #f1f5f9' }}>
                <p className="text-sm font-bold text-gray-700 mb-3">מאפיינים:</p>
                <div className="grid grid-cols-2 gap-2">
                  {(product.features ?? []).map((f, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-gray-600">
                      <span style={{ color: 'var(--gold)' }}>✓</span> {f}
                    </div>
                  ))}
                </div>
              </div>
            )}
            {product.description && <p className="text-sm text-gray-600 leading-relaxed mt-4">{product.description}</p>}
          </div>
        </div>

        {related.length > 0 && (
          <section>
            <h2 className="text-2xl font-black mb-6" style={{ color: 'var(--navy)' }}>מוצרים קשורים</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
              {related.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
