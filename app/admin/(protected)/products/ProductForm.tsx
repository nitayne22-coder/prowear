'use client';
import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import type { Product, BulkPrice } from '@/types';

const CATS = [
  { id: 'workwear', label: 'ביגוד עבודה' },
  { id: 'branded', label: 'ביגוד ממותג' },
  { id: 'promo', label: 'מוצרי פרסום' },
  { id: 'safety', label: 'ציוד בטיחות' },
];

const EMOJIS = ['👕','👔','🧥','🧤','🧢','👖','🦺','⛑️','🎽','🧦','👟','🎒','👜','☕','🖊️','📓'];

type FormProduct = Omit<Product, 'id' | 'created_at' | 'updated_at'>;

const empty: FormProduct = {
  slug: '', name: '', sub: '', cat: 'workwear',
  price: 0, orig_price: null, emoji: '👕', image_url: null,
  colors: [], color_names: [], sizes: [], badge: null,
  rating: 4.5, review_count: 0, description: '', features: [],
  bulk_prices: [{ qty: '1–9', price: 0 }], brandable: true, active: true,
};

interface Props {
  initial?: Product;
  mode: 'new' | 'edit';
}

export default function ProductForm({ initial, mode }: Props) {
  const router = useRouter();
  const [form, setForm] = useState<FormProduct>(initial ? {
    slug: initial.slug, name: initial.name, sub: initial.sub, cat: initial.cat,
    price: initial.price, orig_price: initial.orig_price ?? null,
    emoji: initial.emoji, image_url: initial.image_url ?? null,
    colors: initial.colors ?? [], color_names: initial.color_names ?? [],
    sizes: initial.sizes ?? [], badge: initial.badge ?? null,
    rating: initial.rating, review_count: initial.review_count,
    description: initial.description, features: initial.features ?? [],
    bulk_prices: initial.bulk_prices ?? [], brandable: initial.brandable,
    active: initial.active,
  } : empty);

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  // Helpers
  const set = (k: keyof FormProduct) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(p => ({ ...p, [k]: e.target.value }));

  const autoSlug = (name: string) =>
    name.trim().toLowerCase()
      .replace(/[\u0590-\u05FF]/g, c => ({ א:'a',ב:'b',ג:'g',ד:'d',ה:'h',ו:'v',ז:'z',ח:'ch',ט:'t',י:'y',כ:'k',ך:'k',ל:'l',מ:'m',ם:'m',נ:'n',ן:'n',ס:'s',ע:'a',פ:'p',ף:'p',צ:'tz',ץ:'tz',ק:'k',ר:'r',ש:'sh',ת:'t' }[c] || c))
      .replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '').replace(/-+/g, '-');

  // Colors
  const addColor = () => setForm(p => ({ ...p, colors: [...p.colors, '#333333'], color_names: [...p.color_names, ''] }));
  const removeColor = (i: number) => setForm(p => ({
    ...p, colors: p.colors.filter((_, j) => j !== i), color_names: p.color_names.filter((_, j) => j !== i),
  }));
  const setColor = (i: number, val: string) => setForm(p => ({ ...p, colors: p.colors.map((c, j) => j === i ? val : c) }));
  const setColorName = (i: number, val: string) => setForm(p => ({ ...p, color_names: p.color_names.map((c, j) => j === i ? val : c) }));

  // Sizes
  const [sizeInput, setSizeInput] = useState('');
  const addSize = () => {
    if (!sizeInput.trim()) return;
    setForm(p => ({ ...p, sizes: [...p.sizes, sizeInput.trim()] }));
    setSizeInput('');
  };
  const removeSize = (i: number) => setForm(p => ({ ...p, sizes: p.sizes.filter((_, j) => j !== i) }));

  // Features
  const [featureInput, setFeatureInput] = useState('');
  const addFeature = () => {
    if (!featureInput.trim()) return;
    setForm(p => ({ ...p, features: [...p.features, featureInput.trim()] }));
    setFeatureInput('');
  };
  const removeFeature = (i: number) => setForm(p => ({ ...p, features: p.features.filter((_, j) => j !== i) }));

  // Bulk prices
  const addBulk = () => setForm(p => ({ ...p, bulk_prices: [...p.bulk_prices, { qty: '', price: 0 }] }));
  const removeBulk = (i: number) => setForm(p => ({ ...p, bulk_prices: p.bulk_prices.filter((_, j) => j !== i) }));
  const setBulk = (i: number, field: keyof BulkPrice, val: string) =>
    setForm(p => ({ ...p, bulk_prices: p.bulk_prices.map((b, j) => j === i ? { ...b, [field]: field === 'price' ? Number(val) : val } : b) }));

  // Image upload
  const uploadImage = async (file: File) => {
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/upload', { method: 'POST', body: fd });
    const data = await res.json();
    setUploading(false);
    if (res.ok) setForm(p => ({ ...p, image_url: data.url }));
    else setError(data.error || 'שגיאת העלאה');
  };

  // Validate
  const validate = (): string | null => {
    if (!form.name.trim()) return 'שם המוצר חובה';
    if (!form.slug.trim()) return 'Slug חובה';
    if (form.price <= 0) return 'מחיר חייב להיות גדול מ-0';
    if (!form.description.trim()) return 'תיאור חובה';
    return null;
  };

  // Save
  const save = async () => {
    const err = validate();
    if (err) { setError(err); return; }
    setSaving(true);
    setError('');
    try {
      const url = mode === 'new' ? '/api/products' : `/api/products/${initial!.id}`;
      const method = mode === 'new' ? 'POST' : 'PATCH';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'שגיאה בשמירה'); return; }
      setSuccess('נשמר בהצלחה! ✓');
      setTimeout(() => router.push('/admin/products'), 1200);
    } finally {
      setSaving(false);
    }
  };

  const inputCls = 'w-full px-4 py-2.5 rounded-xl text-sm outline-none bg-gray-50 focus:bg-white transition-all';
  const inputStyle = { border: '1.5px solid #e5e7eb', fontFamily: 'Heebo, sans-serif' };
  const labelCls = 'block text-xs font-bold text-gray-600 mb-1.5';

  return (
    <div className="max-w-3xl">
      {error && <div className="mb-4 px-4 py-3 rounded-xl text-sm font-medium text-red-700 bg-red-50 border border-red-200">⚠️ {error}</div>}
      {success && <div className="mb-4 px-4 py-3 rounded-xl text-sm font-medium text-green-700 bg-green-50 border border-green-200">✅ {success}</div>}

      {/* ── Basic info ── */}
      <section className="bg-white rounded-2xl shadow-card p-6 mb-5">
        <h2 className="font-black text-sm mb-4 pb-3 border-b border-gray-100" style={{ color: 'var(--navy)' }}>פרטים בסיסיים</h2>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="col-span-2">
            <label className={labelCls}>שם המוצר *</label>
            <input className={inputCls} style={inputStyle} value={form.name}
              onChange={e => {
                setForm(p => ({ ...p, name: e.target.value, slug: mode === 'new' ? autoSlug(e.target.value) : p.slug }));
              }}
              placeholder="חולצת פולו מקצועית" />
          </div>
          <div>
            <label className={labelCls}>Slug (URL) *</label>
            <input className={inputCls} style={inputStyle} value={form.slug}
              onChange={e => setForm(p => ({ ...p, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') }))}
              placeholder="polo-shirt-pro" dir="ltr" />
          </div>
          <div>
            <label className={labelCls}>תת-קטגוריה</label>
            <input className={inputCls} style={inputStyle} value={form.sub} onChange={set('sub')} placeholder="ביגוד עבודה" />
          </div>
          <div>
            <label className={labelCls}>קטגוריה *</label>
            <select className={inputCls} style={inputStyle} value={form.cat} onChange={set('cat')}>
              {CATS.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>אמוג'י</label>
            <div className="flex gap-1.5 flex-wrap">
              {EMOJIS.map(e => (
                <button key={e} type="button" onClick={() => setForm(p => ({ ...p, emoji: e }))}
                  className={`w-9 h-9 rounded-lg text-lg transition-all ${form.emoji === e ? 'ring-2 ring-[--navy] scale-110' : 'hover:bg-gray-100'}`}>
                  {e}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div>
          <label className={labelCls}>תיאור המוצר *</label>
          <textarea className={inputCls} style={{ ...inputStyle, minHeight: 90, resize: 'vertical' }}
            value={form.description} onChange={set('description')}
            placeholder="תיאור מפורט של המוצר..." />
        </div>
      </section>

      {/* ── Pricing ── */}
      <section className="bg-white rounded-2xl shadow-card p-6 mb-5">
        <h2 className="font-black text-sm mb-4 pb-3 border-b border-gray-100" style={{ color: 'var(--navy)' }}>תמחור</h2>
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div>
            <label className={labelCls}>מחיר בסיס (₪) *</label>
            <input type="number" className={inputCls} style={inputStyle} value={form.price}
              onChange={e => setForm(p => ({ ...p, price: Number(e.target.value) }))} min="0" step="0.01" dir="ltr" />
          </div>
          <div>
            <label className={labelCls}>מחיר מקורי (₪)</label>
            <input type="number" className={inputCls} style={inputStyle}
              value={form.orig_price ?? ''} placeholder="ריק = אין מחיר מקורי"
              onChange={e => setForm(p => ({ ...p, orig_price: e.target.value ? Number(e.target.value) : null }))}
              min="0" step="0.01" dir="ltr" />
          </div>
          <div>
            <label className={labelCls}>תגית</label>
            <select className={inputCls} style={inputStyle} value={form.badge ?? ''}
              onChange={e => setForm(p => ({ ...p, badge: e.target.value || null }))}>
              <option value="">ללא תגית</option>
              <option value="חדש">חדש</option>
              <option value="מבצע">מבצע</option>
              <option value="פופולרי">פופולרי</option>
            </select>
          </div>
        </div>
        <div>
          <label className={labelCls}>מחירי כמות</label>
          {form.bulk_prices.map((bp, i) => (
            <div key={i} className="flex gap-2 mb-2">
              <input className="flex-1 px-3 py-2 rounded-xl text-sm border border-gray-200 outline-none"
                style={{ fontFamily: 'Heebo, sans-serif' }} value={bp.qty} placeholder="1–9"
                onChange={e => setBulk(i, 'qty', e.target.value)} />
              <input type="number" className="w-28 px-3 py-2 rounded-xl text-sm border border-gray-200 outline-none"
                style={{ fontFamily: 'Heebo, sans-serif' }} value={bp.price} placeholder="מחיר"
                onChange={e => setBulk(i, 'price', e.target.value)} min="0" dir="ltr" />
              <button type="button" onClick={() => removeBulk(i)}
                className="w-9 h-9 rounded-xl text-red-400 hover:bg-red-50 transition-colors text-sm">✕</button>
            </div>
          ))}
          <button type="button" onClick={addBulk}
            className="text-xs font-bold px-3 py-1.5 rounded-lg border border-dashed border-gray-300 text-gray-500 hover:border-[--navy] hover:text-[--navy] transition-colors">
            + הוסף שורת כמות
          </button>
        </div>
      </section>

      {/* ── Variants ── */}
      <section className="bg-white rounded-2xl shadow-card p-6 mb-5">
        <h2 className="font-black text-sm mb-4 pb-3 border-b border-gray-100" style={{ color: 'var(--navy)' }}>צבעים ומידות</h2>

        {/* Colors */}
        <div className="mb-4">
          <label className={labelCls}>צבעים</label>
          {form.colors.map((c, i) => (
            <div key={i} className="flex gap-2 mb-2 items-center">
              <input type="color" value={c} onChange={e => setColor(i, e.target.value)}
                className="w-10 h-10 rounded-lg cursor-pointer border border-gray-200" />
              <input className="flex-1 px-3 py-2 rounded-xl text-sm border border-gray-200 outline-none"
                style={{ fontFamily: 'Heebo, sans-serif' }} value={form.color_names[i] ?? ''}
                placeholder="שם הצבע (למשל: נייבי)" onChange={e => setColorName(i, e.target.value)} />
              <span className="text-xs text-gray-400 font-mono" dir="ltr">{c}</span>
              <button type="button" onClick={() => removeColor(i)}
                className="w-8 h-8 rounded-lg text-red-400 hover:bg-red-50 transition-colors text-sm">✕</button>
            </div>
          ))}
          <button type="button" onClick={addColor}
            className="text-xs font-bold px-3 py-1.5 rounded-lg border border-dashed border-gray-300 text-gray-500 hover:border-[--navy] hover:text-[--navy] transition-colors">
            + הוסף צבע
          </button>
        </div>

        {/* Sizes */}
        <div>
          <label className={labelCls}>מידות</label>
          <div className="flex flex-wrap gap-2 mb-2">
            {form.sizes.map((s, i) => (
              <span key={i} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-bold bg-gray-100 text-gray-700">
                {s}
                <button type="button" onClick={() => removeSize(i)} className="text-gray-400 hover:text-red-500 ml-1">✕</button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input className="flex-1 max-w-[160px] px-3 py-2 rounded-xl text-sm border border-gray-200 outline-none"
              style={{ fontFamily: 'Heebo, sans-serif' }} value={sizeInput}
              onChange={e => setSizeInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSize())}
              placeholder="S, M, L, 32, One Size..." />
            <button type="button" onClick={addSize}
              className="px-3 py-2 rounded-xl text-sm font-bold border border-gray-200 hover:border-[--navy] text-gray-600 hover:text-[--navy] transition-colors">
              + הוסף
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-1.5">לחץ Enter או + להוספה</p>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="bg-white rounded-2xl shadow-card p-6 mb-5">
        <h2 className="font-black text-sm mb-4 pb-3 border-b border-gray-100" style={{ color: 'var(--navy)' }}>תכונות המוצר</h2>
        <div className="flex flex-col gap-2 mb-2">
          {form.features.map((f, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="flex-1 text-sm px-3 py-1.5 bg-gray-50 rounded-lg border border-gray-100">{f}</span>
              <button type="button" onClick={() => removeFeature(i)} className="text-red-400 hover:text-red-600 transition-colors text-sm">✕</button>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <input className="flex-1 px-3 py-2 rounded-xl text-sm border border-gray-200 outline-none"
            style={{ fontFamily: 'Heebo, sans-serif' }} value={featureInput}
            onChange={e => setFeatureInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addFeature())}
            placeholder="פוליאסטר 100%, עמיד לכביסה..." />
          <button type="button" onClick={addFeature}
            className="px-3 py-2 rounded-xl text-sm font-bold border border-gray-200 hover:border-[--navy] text-gray-600 hover:text-[--navy] transition-colors">
            + הוסף
          </button>
        </div>
      </section>

      {/* ── Image ── */}
      <section className="bg-white rounded-2xl shadow-card p-6 mb-5">
        <h2 className="font-black text-sm mb-4 pb-3 border-b border-gray-100" style={{ color: 'var(--navy)' }}>תמונת מוצר</h2>
        <div
          onClick={() => fileRef.current?.click()}
          className="rounded-xl p-6 text-center cursor-pointer transition-all hover:opacity-80"
          style={{ border: '2px dashed #e5e7eb', background: form.image_url ? 'transparent' : '#f8fafc' }}
        >
          {form.image_url ? (
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={form.image_url} alt="product" className="max-h-40 mx-auto rounded-lg object-cover" />
              <p className="text-xs text-gray-400 mt-2">לחץ להחלפת תמונה</p>
            </div>
          ) : (
            <>
              <div className="text-3xl mb-2">{uploading ? '⏳' : '📷'}</div>
              <p className="text-sm font-semibold text-gray-600">{uploading ? 'מעלה...' : 'לחץ להעלאת תמונה'}</p>
              <p className="text-xs text-gray-400 mt-1">JPG, PNG, WebP · מקסימום 5MB</p>
            </>
          )}
        </div>
        <input ref={fileRef} type="file" className="hidden" accept="image/jpeg,image/png,image/webp"
          onChange={e => { const f = e.target.files?.[0]; if (f) uploadImage(f); }} />
        {form.image_url && (
          <button type="button" onClick={() => setForm(p => ({ ...p, image_url: null }))}
            className="mt-2 text-xs text-red-400 hover:text-red-600 font-medium transition-colors">
            הסר תמונה
          </button>
        )}
      </section>

      {/* ── Settings ── */}
      <section className="bg-white rounded-2xl shadow-card p-6 mb-6">
        <h2 className="font-black text-sm mb-4 pb-3 border-b border-gray-100" style={{ color: 'var(--navy)' }}>הגדרות</h2>
        <div className="flex flex-col gap-3">
          {[
            { key: 'brandable' as keyof FormProduct, label: 'ניתן למיתוג', desc: 'האם ניתן להוסיף לוגו/הדפסה למוצר זה' },
            { key: 'active' as keyof FormProduct, label: 'מוצר פעיל', desc: 'מוצרים לא פעילים מוסתרים מהאתר' },
          ].map(opt => (
            <label key={opt.key} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors">
              <div>
                <p className="text-sm font-bold text-gray-700">{opt.label}</p>
                <p className="text-xs text-gray-400">{opt.desc}</p>
              </div>
              <div
                onClick={() => setForm(p => ({ ...p, [opt.key]: !p[opt.key] }))}
                className={`w-11 h-6 rounded-full transition-colors relative ${form[opt.key] ? 'bg-[--navy]' : 'bg-gray-300'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${form[opt.key] ? 'left-6' : 'left-1'}`} />
              </div>
            </label>
          ))}
        </div>
      </section>

      {/* ── Actions ── */}
      <div className="flex gap-3">
        <button
          onClick={save}
          disabled={saving || uploading}
          className="flex-1 py-3.5 rounded-2xl font-black text-base text-white transition-all hover:brightness-110 disabled:opacity-60"
          style={{ background: 'var(--navy)' }}
        >
          {saving ? '⏳ שומר...' : mode === 'new' ? '✅ צור מוצר' : '✅ שמור שינויים'}
        </button>
        <button
          type="button"
          onClick={() => router.push('/admin/products')}
          className="px-6 py-3.5 rounded-2xl font-bold text-gray-600 border border-gray-200 hover:bg-gray-50 transition-colors"
        >
          ביטול
        </button>
      </div>
    </div>
  );
}
