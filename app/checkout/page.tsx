'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useCart } from '@/lib/store';
import Link from 'next/link';

type PayMethod = 'card' | 'transfer' | 'bit';

export default function CheckoutPage() {
  const router = useRouter();
  const { items, total, clearCart } = useCart();
  const subtotal = total();
  const shipping = subtotal >= 500 ? 0 : 35;
  const grandTotal = subtotal + shipping;

  const [payMethod, setPayMethod] = useState<PayMethod>('card');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [form, setForm] = useState({
    fname: '', lname: '', email: '', phone: '',
    company: '', address: '', city: '', zip: '',
    cardNum: '', cardExp: '', cardCvv: '', notes: '',
  });

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((prev) => ({ ...prev, [k]: e.target.value }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.fname.trim()) e.fname = 'שדה חובה';
    if (!form.lname.trim()) e.lname = 'שדה חובה';
    if (!form.email.match(/^[^@]+@[^@]+\.[^@]+$/)) e.email = 'אימייל לא תקין';
    if (!form.phone.trim()) e.phone = 'שדה חובה';
    if (!form.address.trim()) e.address = 'שדה חובה';
    if (!form.city.trim()) e.city = 'שדה חובה';
    if (payMethod === 'card') {
      if (form.cardNum.replace(/\s/g, '').length < 16) e.cardNum = 'מספר כרטיס לא תקין';
      if (!form.cardExp.match(/^\d{2}\/\d{2}$/)) e.cardExp = 'תוקף לא תקין (MM/YY)';
      if (form.cardCvv.length < 3) e.cardCvv = 'CVV לא תקין';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const placeOrder = async () => {
    if (items.length === 0) { router.push('/products'); return; }
    if (!validate()) return;
    setLoading(true);
    // Simulate API call
    await new Promise((r) => setTimeout(r, 1200));
    clearCart();
    const orderNum = `#${Math.floor(Math.random() * 90000 + 10000)}`;
    router.push(`/checkout/success?order=${orderNum}`);
  };

  if (items.length === 0) {
    return (
      <>
        <Navbar />
        <div className="text-center py-20">
          <div className="text-6xl mb-4">🛒</div>
          <h2 className="text-xl font-black text-gray-600 mb-4">העגלה ריקה</h2>
          <Link href="/products" className="inline-block px-6 py-3 rounded-full text-white font-bold" style={{ background: 'var(--navy)' }}>
            לקניות
          </Link>
        </div>
        <Footer />
      </>
    );
  }

  const inputClass = (field: string) =>
    `w-full px-4 py-3 rounded-xl text-sm outline-none transition-all ${errors[field] ? 'border-red-400 bg-red-50' : 'border-gray-200 focus:border-[--navy]'}`;
  const inputStyle = { border: '1.5px solid', fontFamily: 'Heebo, sans-serif' };

  return (
    <>
      <Navbar />
      <main className="max-w-[1100px] mx-auto px-4 sm:px-6 py-10">
        <h1 className="text-3xl font-black mb-8" style={{ color: 'var(--navy)' }}>💳 סיום הזמנה</h1>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Form – 3 cols */}
          <div className="lg:col-span-3 flex flex-col gap-5">

            {/* Personal */}
            <section className="bg-white rounded-2xl p-6 shadow-card">
              <h2 className="font-black text-base mb-5 pb-3" style={{ color: 'var(--navy)', borderBottom: '1px solid #f1f5f9' }}>
                👤 פרטי לקוח
              </h2>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1.5">שם פרטי *</label>
                  <input className={inputClass('fname')} style={inputStyle} placeholder="ישראל" value={form.fname} onChange={set('fname')} />
                  {errors.fname && <p className="text-red-500 text-xs mt-1">{errors.fname}</p>}
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1.5">שם משפחה *</label>
                  <input className={inputClass('lname')} style={inputStyle} placeholder="ישראלי" value={form.lname} onChange={set('lname')} />
                  {errors.lname && <p className="text-red-500 text-xs mt-1">{errors.lname}</p>}
                </div>
              </div>
              <div className="mb-4">
                <label className="block text-xs font-bold text-gray-600 mb-1.5">אימייל *</label>
                <input className={inputClass('email')} style={inputStyle} type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} />
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1.5">טלפון *</label>
                  <input className={inputClass('phone')} style={inputStyle} type="tel" placeholder="050-0000000" value={form.phone} onChange={set('phone')} />
                  {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1.5">שם חברה</label>
                  <input className={inputClass('company')} style={inputStyle} placeholder="שם העסק (אופציונלי)" value={form.company} onChange={set('company')} />
                </div>
              </div>
            </section>

            {/* Shipping */}
            <section className="bg-white rounded-2xl p-6 shadow-card">
              <h2 className="font-black text-base mb-5 pb-3" style={{ color: 'var(--navy)', borderBottom: '1px solid #f1f5f9' }}>
                🚚 כתובת למשלוח
              </h2>
              <div className="mb-4">
                <label className="block text-xs font-bold text-gray-600 mb-1.5">רחוב ומספר *</label>
                <input className={inputClass('address')} style={inputStyle} placeholder="רחוב הרצל 1" value={form.address} onChange={set('address')} />
                {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address}</p>}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1.5">עיר *</label>
                  <input className={inputClass('city')} style={inputStyle} placeholder="תל אביב" value={form.city} onChange={set('city')} />
                  {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city}</p>}
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1.5">מיקוד</label>
                  <input className={inputClass('zip')} style={inputStyle} placeholder="12345" value={form.zip} onChange={set('zip')} />
                </div>
              </div>
            </section>

            {/* Payment */}
            <section className="bg-white rounded-2xl p-6 shadow-card">
              <h2 className="font-black text-base mb-5 pb-3" style={{ color: 'var(--navy)', borderBottom: '1px solid #f1f5f9' }}>
                💳 אמצעי תשלום
              </h2>
              <div className="flex gap-3 mb-5">
                {([
                  { id: 'card' as PayMethod, label: '💳 כרטיס אשראי' },
                  { id: 'transfer' as PayMethod, label: '🏦 העברה בנקאית' },
                  { id: 'bit' as PayMethod, label: '📱 ביט / פייבוקס' },
                ]).map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setPayMethod(m.id)}
                    className="flex-1 py-3 px-2 rounded-xl text-xs font-bold transition-all"
                    style={payMethod === m.id
                      ? { background: 'var(--navy)', color: 'white', border: '1.5px solid var(--navy)' }
                      : { background: 'white', color: '#4b5563', border: '1.5px solid #e5e7eb' }
                    }
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {payMethod === 'card' && (
                <>
                  <div className="mb-4">
                    <label className="block text-xs font-bold text-gray-600 mb-1.5">מספר כרטיס *</label>
                    <input
                      className={inputClass('cardNum')} style={inputStyle}
                      placeholder="0000 0000 0000 0000" maxLength={19}
                      value={form.cardNum}
                      onChange={(e) => {
                        const v = e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim();
                        setForm((p) => ({ ...p, cardNum: v }));
                      }}
                    />
                    {errors.cardNum && <p className="text-red-500 text-xs mt-1">{errors.cardNum}</p>}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-600 mb-1.5">תוקף *</label>
                      <input
                        className={inputClass('cardExp')} style={inputStyle}
                        placeholder="MM/YY" maxLength={5}
                        value={form.cardExp}
                        onChange={(e) => {
                          let v = e.target.value.replace(/\D/g, '');
                          if (v.length >= 3) v = v.slice(0, 2) + '/' + v.slice(2, 4);
                          setForm((p) => ({ ...p, cardExp: v }));
                        }}
                      />
                      {errors.cardExp && <p className="text-red-500 text-xs mt-1">{errors.cardExp}</p>}
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-600 mb-1.5">CVV *</label>
                      <input
                        className={inputClass('cardCvv')} style={inputStyle}
                        placeholder="000" maxLength={4}
                        value={form.cardCvv}
                        onChange={(e) => setForm((p) => ({ ...p, cardCvv: e.target.value.replace(/\D/g, '') }))}
                      />
                      {errors.cardCvv && <p className="text-red-500 text-xs mt-1">{errors.cardCvv}</p>}
                    </div>
                  </div>
                </>
              )}

              {payMethod === 'transfer' && (
                <div className="rounded-xl p-4 text-sm text-gray-600" style={{ background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                  <p className="font-bold mb-2" style={{ color: 'var(--navy)' }}>פרטי העברה בנקאית:</p>
                  <p>בנק: הפועלים · סניף: 123 · חשבון: 456789</p>
                  <p className="mt-1">שם: ProWear בע"מ</p>
                  <p className="mt-2 text-xs text-gray-400">לאחר ההעברה שלח אישור לאימייל info@prowear.co.il</p>
                </div>
              )}

              {payMethod === 'bit' && (
                <div className="rounded-xl p-4 text-sm text-gray-600" style={{ background: '#f0fff4', border: '1px solid #bbf7d0' }}>
                  <p className="font-bold mb-2 text-green-700">תשלום דרך ביט / פייבוקס:</p>
                  <p>מספר: <strong>050-1234567</strong> (ProWear)</p>
                  <p className="mt-2 text-xs text-green-600">לאחר התשלום שלח צילום מסך לוואטסאפ</p>
                </div>
              )}

              <div className="mt-4">
                <label className="block text-xs font-bold text-gray-600 mb-1.5">הערות להזמנה</label>
                <textarea
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none resize-none"
                  style={{ border: '1.5px solid #e5e7eb', minHeight: 80, fontFamily: 'Heebo, sans-serif' }}
                  placeholder="הוראות מיוחדות, פרטי מיתוג, מועד דרוש..."
                  value={form.notes}
                  onChange={set('notes')}
                />
              </div>
            </section>
          </div>

          {/* Summary – 2 cols */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl p-6 shadow-card sticky top-28">
              <h2 className="font-black text-base mb-5 pb-3" style={{ color: 'var(--navy)', borderBottom: '1px solid #f1f5f9' }}>
                📋 סיכום הזמנה
              </h2>

              <div className="flex flex-col gap-2.5 mb-4">
                {items.map((item) => (
                  <div key={`${item.id}-${item.size}`} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{item.emoji}</span>
                      <div>
                        <p className="font-semibold text-gray-700 text-xs leading-tight">{item.name}</p>
                        <p className="text-gray-400 text-[11px]">{item.size} · ×{item.qty}</p>
                      </div>
                    </div>
                    <span className="font-bold text-sm" style={{ color: 'var(--navy)' }}>₪{item.price * item.qty}</span>
                  </div>
                ))}
              </div>

              <div className="pt-3 flex flex-col gap-2" style={{ borderTop: '1px solid #f1f5f9' }}>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>סכום ביניים</span><span>₪{subtotal}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>משלוח</span>
                  <span className={shipping === 0 ? 'text-green-600 font-bold' : ''}>{shipping === 0 ? 'חינם ✓' : `₪${shipping}`}</span>
                </div>
                <div className="flex justify-between font-black text-lg pt-2 mt-1" style={{ borderTop: '2px solid #f1f5f9', color: 'var(--navy)' }}>
                  <span>סה"כ</span><span>₪{grandTotal}</span>
                </div>
              </div>

              <button
                onClick={placeOrder}
                disabled={loading}
                className="w-full mt-5 py-4 rounded-2xl font-black text-base transition-all hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed"
                style={{ background: 'var(--gold)', color: 'var(--navy)' }}
              >
                {loading ? '⏳ מעבד הזמנה...' : '✅ אשר הזמנה'}
              </button>

              <div className="flex items-center justify-center gap-2 mt-4 text-xs text-gray-400">
                <span>🔒</span><span>SSL מאובטח</span>
                <span>·</span>
                <span>💳</span><span>PCI Compliant</span>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
