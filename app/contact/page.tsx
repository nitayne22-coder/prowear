'use client';
import { useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', company: '', email: '', phone: '', subject: 'הצעת מחיר', message: '' });
  const [sent, setSent] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(p => ({ ...p, [k]: e.target.value }));

  const submit = async () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'שדה חובה';
    if (!form.email.match(/^[^@]+@[^@]+\.[^@]+$/)) e.email = 'אימייל לא תקין';
    if (!form.message.trim()) e.message = 'שדה חובה';
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    setLoading(true);
    setServerError('');
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { setServerError(data.error || 'שגיאה בשליחה'); return; }
      setSent(true);
    } finally {
      setLoading(false);
    }
  };

  const inputBase = (k: string) => ({
    className: `w-full px-4 py-3 rounded-xl text-sm outline-none transition-all ${errors[k] ? 'bg-red-50' : 'bg-gray-50 focus:bg-white'}`,
    style: { border: `1.5px solid ${errors[k] ? '#f87171' : '#e5e7eb'}`, fontFamily: 'Heebo, sans-serif' },
  });

  return (
    <>
      <Navbar />
      <main>
        <div className="hero-gradient py-16 text-center text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '28px 28px' }} />
          <div className="relative z-10">
            <p className="text-xs font-bold tracking-widest uppercase mb-3" style={{ color: 'var(--gold)' }}>תמיד כאן בשבילך</p>
            <h1 className="text-4xl font-black mb-3">צור <span style={{ color: 'var(--gold)' }}>קשר</span></h1>
            <p className="text-white/65 text-base">נחזור אליך תוך 24 שעות · אנחנו שמחים לעזור!</p>
          </div>
        </div>

        <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-14">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            <div className="lg:col-span-3">
              <div className="bg-white rounded-2xl p-8 shadow-card">
                <h2 className="font-black text-xl mb-6" style={{ color: 'var(--navy)' }}>שלח הודעה</h2>
                {sent ? (
                  <div className="text-center py-10">
                    <div className="text-5xl mb-4">🎉</div>
                    <h3 className="text-xl font-black mb-2" style={{ color: 'var(--navy)' }}>ההודעה נשלחה!</h3>
                    <p className="text-gray-500">נחזור אליך בהקדם. שעות פעילות: א'-ה' 8:00–18:00</p>
                  </div>
                ) : (
                  <>
                    {serverError && <div className="mb-4 px-4 py-3 rounded-xl text-sm font-medium text-red-700 bg-red-50">⚠️ {serverError}</div>}
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1.5">שם מלא *</label>
                        <input {...inputBase('name')} placeholder="ישראל ישראלי" value={form.name} onChange={set('name')} />
                        {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1.5">שם חברה</label>
                        <input {...inputBase('company')} placeholder="שם העסק" value={form.company} onChange={set('company')} />
                      </div>
                    </div>
                    <div className="mb-4">
                      <label className="block text-xs font-bold text-gray-600 mb-1.5">אימייל *</label>
                      <input {...inputBase('email')} type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} />
                      {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                    </div>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1.5">טלפון</label>
                        <input {...inputBase('phone')} type="tel" placeholder="050-0000000" value={form.phone} onChange={set('phone')} />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1.5">נושא</label>
                        <select {...inputBase('subject')} value={form.subject} onChange={set('subject')}>
                          <option>הצעת מחיר</option><option>הזמנה חדשה</option>
                          <option>שאלה על מוצר</option><option>מיתוג ולוגו</option><option>אחר</option>
                        </select>
                      </div>
                    </div>
                    <div className="mb-6">
                      <label className="block text-xs font-bold text-gray-600 mb-1.5">הודעה *</label>
                      <textarea {...inputBase('message')} placeholder="פרט את הצורך שלך..." value={form.message} onChange={set('message')}
                        style={{ ...inputBase('message').style, minHeight: 130, resize: 'vertical' }} />
                      {errors.message && <p className="text-red-500 text-xs mt-1">{errors.message}</p>}
                    </div>
                    <button onClick={submit} disabled={loading}
                      className="w-full py-4 rounded-2xl font-black text-base text-white transition-all hover:brightness-110 disabled:opacity-60"
                      style={{ background: 'var(--navy)' }}>
                      {loading ? '⏳ שולח...' : '📤 שלח הודעה'}
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="lg:col-span-2 flex flex-col gap-4">
              <div className="rounded-2xl p-7 text-white" style={{ background: 'var(--navy)' }}>
                <h3 className="font-black text-lg mb-6">פרטי התקשרות</h3>
                {[{ icon: '📍', label: 'כתובת', val: 'רחוב התעשייה 15, תל אביב' }, { icon: '📞', label: 'טלפון', val: '03-1234567' }, { icon: '📱', label: 'וואטסאפ', val: '050-1234567' }, { icon: '📧', label: 'אימייל', val: 'info@prowear.co.il' }, { icon: '🕐', label: 'שעות פעילות', val: "א'-ה' 8:00–18:00" }]
                  .map(item => (
                    <div key={item.label} className="flex items-start gap-3 mb-5">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0" style={{ background: 'rgba(255,255,255,0.1)' }}>{item.icon}</div>
                      <div>
                        <p className="text-white/50 text-xs mb-0.5">{item.label}</p>
                        <p className="text-white font-semibold text-sm">{item.val}</p>
                      </div>
                    </div>
                  ))}
                <a href="https://wa.me/972501234567?text=שלום, אני מעוניין לקבל הצעת מחיר" target="_blank" rel="noopener noreferrer"
                  className="block w-full text-center font-black py-4 rounded-2xl text-white transition-all hover:brightness-110 mt-2"
                  style={{ background: '#25d366' }}>
                  💬 שלח לנו וואטסאפ
                </a>
              </div>
              <div className="bg-white rounded-2xl p-6 shadow-card">
                <h4 className="font-black text-sm mb-4" style={{ color: 'var(--navy)' }}>שאלות נפוצות</h4>
                {[{ q: 'מה המינימום להזמנה?', a: 'אין מינימום לרוב המוצרים. הנחות כמות מ-10 יחידות.' }, { q: 'מה זמן האספקה?', a: '3-5 ימי עסקים לרוב ההזמנות.' }, { q: 'אפשר לראות דוגמה לפני?', a: 'כן! שלחו לוגו ונחזיר מוק-אפ דיגיטלי חינם.' }]
                  .map(item => (
                    <div key={item.q} className="mb-4 pb-4" style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <p className="font-bold text-xs text-gray-700 mb-1">{item.q}</p>
                      <p className="text-xs text-gray-500 leading-relaxed">{item.a}</p>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
