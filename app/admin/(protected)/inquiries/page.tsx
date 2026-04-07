'use client';
import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import type { Inquiry, InquiryStatus } from '@/types';

const STATUS_LABELS: Record<InquiryStatus, string> = { new: 'חדש', in_progress: 'בטיפול', done: 'טופל' };
const STATUS_STYLE: Record<InquiryStatus, React.CSSProperties> = {
  new: { background: '#fef3c7', color: '#92400e' },
  in_progress: { background: '#dbeafe', color: '#1e40af' },
  done: { background: '#d1fae5', color: '#065f46' },
};

function InquiriesContent() {
  const searchParams = useSearchParams();
  const focusId = searchParams.get('id');
  const statusFilter = searchParams.get('status') as InquiryStatus | null;

  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Inquiry | null>(null);
  const [notes, setNotes] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);
  const [filter, setFilter] = useState<InquiryStatus | 'all'>(statusFilter || 'all');

  const load = async () => {
    setLoading(true);
    const res = await fetch('/api/inquiries');
    const data = await res.json();
    const list: Inquiry[] = Array.isArray(data) ? data : [];
    setInquiries(list);
    if (focusId) {
      const found = list.find(i => i.id === focusId);
      if (found) { setSelected(found); setNotes(found.notes || ''); }
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const open = (inq: Inquiry) => { setSelected(inq); setNotes(inq.notes || ''); };

  const setStatus = async (inq: Inquiry, status: InquiryStatus) => {
    await fetch(`/api/inquiries/${inq.id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }),
    });
    setInquiries(prev => prev.map(x => x.id === inq.id ? { ...x, status } : x));
    if (selected?.id === inq.id) setSelected(s => s ? { ...s, status } : s);
  };

  const saveNotes = async () => {
    if (!selected) return;
    setSavingNotes(true);
    await fetch(`/api/inquiries/${selected.id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ notes }),
    });
    setInquiries(prev => prev.map(x => x.id === selected.id ? { ...x, notes } : x));
    setSelected(s => s ? { ...s, notes } : s);
    setSavingNotes(false);
  };

  const deleteInquiry = async (inq: Inquiry) => {
    if (!confirm(`מחק פנייה של "${inq.name}"?`)) return;
    await fetch(`/api/inquiries/${inq.id}`, { method: 'DELETE' });
    setInquiries(prev => prev.filter(x => x.id !== inq.id));
    if (selected?.id === inq.id) setSelected(null);
  };

  const filtered = filter === 'all' ? inquiries : inquiries.filter(i => i.status === filter);
  const newCount = inquiries.filter(i => i.status === 'new').length;

  return (
    <div className="p-6 max-w-6xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black" style={{ color: 'var(--navy)' }}>💬 ניהול פניות</h1>
          <p className="text-gray-400 text-sm mt-0.5">
            {inquiries.length} פניות · {newCount > 0 && <span className="text-amber-600 font-bold">{newCount} חדשות</span>}
          </p>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {(['all', 'new', 'in_progress', 'done'] as const).map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${filter === s ? 'text-white' : 'bg-white text-gray-600 hover:bg-gray-50 shadow-card'}`}
            style={filter === s ? { background: 'var(--navy)' } : {}}>
            {s === 'all' ? `הכל (${inquiries.length})` : `${STATUS_LABELS[s]} (${inquiries.filter(i => i.status === s).length})`}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* List */}
        <div className="flex flex-col gap-3">
          {loading ? (
            <div className="text-center py-14 text-gray-400">⏳ טוען...</div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-14 text-gray-400"><div className="text-4xl mb-3">💬</div><p>אין פניות</p></div>
          ) : (
            filtered.map(inq => (
              <div key={inq.id}
                onClick={() => open(inq)}
                className={`bg-white rounded-2xl shadow-card p-4 cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-card-hover ${selected?.id === inq.id ? 'ring-2 ring-[--navy]' : ''}`}>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <p className="font-black text-sm text-gray-800">{inq.name}</p>
                    {inq.company && <p className="text-xs text-gray-400">{inq.company}</p>}
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full flex-shrink-0" style={STATUS_STYLE[inq.status]}>
                    {STATUS_LABELS[inq.status]}
                  </span>
                </div>
                <p className="text-sm text-gray-600 font-medium truncate mb-1">{inq.subject}</p>
                <p className="text-xs text-gray-400 truncate">{inq.message}</p>
                <p className="text-xs text-gray-300 mt-2">{new Date(inq.created_at!).toLocaleDateString('he-IL')}</p>
              </div>
            ))
          )}
        </div>

        {/* Detail panel */}
        {selected ? (
          <div className="bg-white rounded-2xl shadow-card p-6 sticky top-6 h-fit">
            <div className="flex items-start justify-between mb-5">
              <div>
                <h3 className="font-black text-base" style={{ color: 'var(--navy)' }}>{selected.name}</h3>
                {selected.company && <p className="text-xs text-gray-400 mt-0.5">{selected.company}</p>}
                <p className="text-xs text-gray-400 mt-1">{new Date(selected.created_at!).toLocaleString('he-IL')}</p>
              </div>
              <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>

            {/* Contact info */}
            <div className="grid grid-cols-2 gap-2 mb-4 text-sm">
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="text-xs text-gray-400 mb-0.5">אימייל</p>
                <a href={`mailto:${selected.email}`} className="font-medium text-blue-600 hover:underline text-xs">{selected.email}</a>
              </div>
              {selected.phone && (
                <div className="bg-gray-50 rounded-xl p-3">
                  <p className="text-xs text-gray-400 mb-0.5">טלפון</p>
                  <a href={`tel:${selected.phone}`} className="font-medium text-blue-600 hover:underline text-xs">{selected.phone}</a>
                </div>
              )}
            </div>

            {/* Subject + message */}
            <div className="mb-4">
              <p className="text-xs font-bold text-gray-500 mb-1">נושא</p>
              <p className="text-sm font-bold text-gray-800">{selected.subject}</p>
            </div>
            <div className="mb-5">
              <p className="text-xs font-bold text-gray-500 mb-1.5">הודעה</p>
              <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                {selected.message}
              </div>
            </div>

            {/* Status */}
            <div className="mb-4">
              <p className="text-xs font-bold text-gray-500 mb-2">עדכן סטטוס</p>
              <div className="flex gap-2">
                {(Object.keys(STATUS_LABELS) as InquiryStatus[]).map(s => (
                  <button key={s} onClick={() => setStatus(selected, s)}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${selected.status === s ? 'text-white' : 'text-gray-600 border border-gray-200 hover:border-gray-400'}`}
                    style={selected.status === s ? STATUS_STYLE[s] : {}}>
                    {STATUS_LABELS[s]}
                  </button>
                ))}
              </div>
            </div>

            {/* Notes */}
            <div className="mb-5">
              <p className="text-xs font-bold text-gray-500 mb-1.5">הערות פנימיות</p>
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="הוסף הערות לפנייה זו..."
                className="w-full px-3 py-2.5 rounded-xl text-sm outline-none bg-gray-50 focus:bg-white transition-all resize-none"
                style={{ border: '1.5px solid #e5e7eb', minHeight: 80, fontFamily: 'Heebo, sans-serif' }}
              />
              <button onClick={saveNotes} disabled={savingNotes}
                className="mt-2 text-xs font-bold px-4 py-2 rounded-lg text-white transition-all hover:brightness-110 disabled:opacity-60"
                style={{ background: 'var(--navy)' }}>
                {savingNotes ? '⏳ שומר...' : '💾 שמור הערות'}
              </button>
            </div>

            {/* Quick actions */}
            <div className="flex gap-2 flex-wrap">
              <a href={`mailto:${selected.email}?subject=Re: ${encodeURIComponent(selected.subject)}`}
                className="text-xs font-bold px-3 py-2 rounded-xl border border-blue-200 text-blue-600 hover:bg-blue-50 transition-colors">
                📧 שלח מייל
              </a>
              {selected.phone && (
                <a href={`https://wa.me/972${selected.phone.replace(/[^0-9]/g,'').slice(-9)}?text=${encodeURIComponent(`שלום ${selected.name}, בהמשך לפנייתך...`)}`}
                  target="_blank" rel="noopener noreferrer"
                  className="text-xs font-bold px-3 py-2 rounded-xl border border-green-200 text-green-600 hover:bg-green-50 transition-colors">
                  💬 וואטסאפ
                </a>
              )}
              <button onClick={() => deleteInquiry(selected)}
                className="text-xs font-bold px-3 py-2 rounded-xl border border-red-200 text-red-400 hover:bg-red-50 transition-colors">
                🗑️ מחק
              </button>
            </div>
          </div>
        ) : (
          <div className="hidden lg:flex bg-white rounded-2xl shadow-card items-center justify-center text-center p-10 text-gray-400 min-h-[300px]">
            <div>
              <div className="text-4xl mb-3">👈</div>
              <p className="text-sm">בחר פנייה לצפייה</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminInquiriesPage() {
  return (
    <Suspense fallback={<div className="p-6 text-gray-400">⏳ טוען...</div>}>
      <InquiriesContent />
    </Suspense>
  );
}
