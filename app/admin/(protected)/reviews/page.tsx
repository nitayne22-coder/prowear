'use client';
import { useEffect, useState } from 'react';
import type { Review } from '@/types';

const STARS = [1, 2, 3, 4, 5];

const empty = { reviewer_name: '', company: '', text: '', rating: 5, visible: true };

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editReview, setEditReview] = useState<Review | null>(null);
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    const res = await fetch('/api/reviews?all=1');
    const data = await res.json();
    setReviews(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openNew = () => { setEditReview(null); setForm(empty); setShowForm(true); setError(''); };
  const openEdit = (r: Review) => {
    setEditReview(r);
    setForm({ reviewer_name: r.reviewer_name, company: r.company || '', text: r.text, rating: r.rating, visible: r.visible });
    setShowForm(true);
    setError('');
  };

  const save = async () => {
    if (!form.reviewer_name.trim() || !form.text.trim()) { setError('שם וטקסט הביקורת חובה'); return; }
    setSaving(true);
    setError('');
    if (editReview) {
      await fetch(`/api/reviews/${editReview.id}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form),
      });
    } else {
      await fetch('/api/reviews', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form),
      });
    }
    setSaving(false);
    setShowForm(false);
    await load();
  };

  const toggleVisible = async (r: Review) => {
    setActionId(r.id);
    await fetch(`/api/reviews/${r.id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ visible: !r.visible }),
    });
    setReviews(prev => prev.map(x => x.id === r.id ? { ...x, visible: !x.visible } : x));
    setActionId(null);
  };

  const deleteReview = async (r: Review) => {
    if (!confirm(`מחק את הביקורת של "${r.reviewer_name}"?`)) return;
    setActionId(r.id);
    await fetch(`/api/reviews/${r.id}`, { method: 'DELETE' });
    setReviews(prev => prev.filter(x => x.id !== r.id));
    setActionId(null);
  };

  const inputCls = 'w-full px-4 py-2.5 rounded-xl text-sm outline-none bg-gray-50 focus:bg-white transition-all';
  const inputStyle = { border: '1.5px solid #e5e7eb', fontFamily: 'Heebo, sans-serif' };

  return (
    <div className="p-6 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black" style={{ color: 'var(--navy)' }}>⭐ ניהול ביקורות</h1>
          <p className="text-gray-400 text-sm mt-0.5">{reviews.length} ביקורות במערכת</p>
        </div>
        <button onClick={openNew}
          className="text-sm font-bold px-4 py-2.5 rounded-xl text-white transition-all hover:brightness-110"
          style={{ background: 'var(--navy)' }}>
          + ביקורת חדשה
        </button>
      </div>

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div className="bg-white rounded-3xl p-7 w-full max-w-md shadow-card-hover">
            <h3 className="font-black text-lg mb-5" style={{ color: 'var(--navy)' }}>
              {editReview ? '✏️ עריכת ביקורת' : '+ ביקורת חדשה'}
            </h3>
            {error && <div className="mb-3 text-red-600 text-sm bg-red-50 rounded-xl px-3 py-2">⚠️ {error}</div>}
            <div className="flex flex-col gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">שם הלקוח *</label>
                <input className={inputCls} style={inputStyle} value={form.reviewer_name}
                  onChange={e => setForm(p => ({ ...p, reviewer_name: e.target.value }))} placeholder="ישראל ישראלי" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">חברה</label>
                <input className={inputCls} style={inputStyle} value={form.company}
                  onChange={e => setForm(p => ({ ...p, company: e.target.value }))} placeholder="שם החברה (אופציונלי)" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">טקסט הביקורת *</label>
                <textarea className={inputCls} style={{ ...inputStyle, minHeight: 80, resize: 'vertical' }}
                  value={form.text} onChange={e => setForm(p => ({ ...p, text: e.target.value }))}
                  placeholder="כתוב את הביקורת כאן..." />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">דירוג</label>
                <div className="flex gap-1">
                  {STARS.map(s => (
                    <button key={s} type="button" onClick={() => setForm(p => ({ ...p, rating: s }))}
                      className="text-2xl transition-transform hover:scale-110"
                      style={{ color: s <= form.rating ? 'var(--gold)' : '#e5e7eb' }}>
                      ★
                    </button>
                  ))}
                  <span className="text-sm text-gray-500 self-center mr-2">{form.rating}/5</span>
                </div>
              </div>
              <label className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl cursor-pointer">
                <input type="checkbox" checked={form.visible} onChange={e => setForm(p => ({ ...p, visible: e.target.checked }))}
                  className="w-4 h-4 rounded" />
                <span className="text-sm font-medium text-gray-700">גלוי באתר</span>
              </label>
              <div className="flex gap-3 mt-1">
                <button onClick={save} disabled={saving}
                  className="flex-1 py-3 rounded-2xl font-black text-sm text-white disabled:opacity-60 transition-all hover:brightness-110"
                  style={{ background: 'var(--navy)' }}>
                  {saving ? '⏳ שומר...' : '✅ שמור'}
                </button>
                <button onClick={() => setShowForm(false)}
                  className="px-5 py-3 rounded-2xl font-bold text-sm text-gray-600 border border-gray-200 hover:bg-gray-50 transition-colors">
                  ביטול
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reviews list */}
      {loading ? (
        <div className="text-center py-14 text-gray-400">⏳ טוען...</div>
      ) : reviews.length === 0 ? (
        <div className="text-center py-14 text-gray-400"><div className="text-4xl mb-3">⭐</div><p>אין ביקורות עדיין</p></div>
      ) : (
        <div className="flex flex-col gap-3">
          {reviews.map(r => (
            <div key={r.id}
              className={`bg-white rounded-2xl shadow-card p-5 transition-opacity ${actionId === r.id ? 'opacity-50' : ''}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 flex-1">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center font-black text-sm text-white flex-shrink-0"
                    style={{ background: 'var(--navy)' }}>
                    {r.reviewer_name[0]}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-black text-sm text-gray-800">{r.reviewer_name}</p>
                      {r.company && <p className="text-xs text-gray-400">{r.company}</p>}
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full"
                        style={r.visible ? { background: '#d1fae5', color: '#065f46' } : { background: '#fee2e2', color: '#991b1b' }}>
                        {r.visible ? 'גלוי' : 'מוסתר'}
                      </span>
                    </div>
                    <div className="flex mt-0.5 mb-2">
                      {STARS.map(s => <span key={s} style={{ color: s <= r.rating ? 'var(--gold)' : '#e5e7eb', fontSize: 14 }}>★</span>)}
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed">{r.text}</p>
                    <p className="text-xs text-gray-400 mt-2">{new Date(r.created_at!).toLocaleDateString('he-IL')}</p>
                  </div>
                </div>
                <div className="flex flex-col gap-1.5 flex-shrink-0">
                  <button onClick={() => openEdit(r)} className="text-xs font-bold text-blue-600 hover:underline">✏️ ערוך</button>
                  <button onClick={() => toggleVisible(r)}
                    className="text-xs font-bold text-gray-500 hover:text-gray-800">
                    {r.visible ? '🙈 הסתר' : '👁 הצג'}
                  </button>
                  <button onClick={() => deleteReview(r)} className="text-xs font-bold text-red-400 hover:text-red-600">🗑️ מחק</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
