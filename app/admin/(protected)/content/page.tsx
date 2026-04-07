'use client';
import { useEffect, useState } from 'react';

type ContentMap = Record<string, string>;

const SECTIONS = [
  {
    title: 'Hero – כותרת ראשית',
    icon: '🏠',
    fields: [
      { key: 'hero_badge', label: 'תגית עליונה', placeholder: '✨ ספק ביגוד תעסוקתי מוביל בישראל' },
      { key: 'hero_title_line1', label: 'כותרת שורה 1', placeholder: 'ביגוד מקצועי' },
      { key: 'hero_title_line2', label: 'כותרת שורה 2 (זהב)', placeholder: 'עם המיתוג שלך' },
      { key: 'hero_subtitle', label: 'תת-כותרת', placeholder: 'הדפסה, רקמה והתאמה אישית...', multiline: true },
    ],
  },
  {
    title: 'מדור מיתוג (CTA)',
    icon: '🎨',
    fields: [
      { key: 'branding_title', label: 'כותרת', placeholder: 'רוצה את הלוגו שלך על כל דבר?' },
      { key: 'branding_subtitle', label: 'תת-כותרת', placeholder: 'הדפסה דיגיטלית, רקמה...', multiline: true },
    ],
  },
  {
    title: 'פרטי עסק',
    icon: '📞',
    fields: [
      { key: 'phone_number', label: 'טלפון', placeholder: '03-1234567' },
      { key: 'whatsapp_number', label: 'מספר וואטסאפ (ללא +)', placeholder: '972501234567' },
      { key: 'email_address', label: 'אימייל', placeholder: 'info@prowear.co.il' },
      { key: 'address', label: 'כתובת', placeholder: 'רחוב התעשייה 15, תל אביב' },
    ],
  },
  {
    title: 'עמוד אודות',
    icon: '🏢',
    fields: [
      { key: 'about_headline', label: 'כותרת ראשית', placeholder: 'מאז 2008...', multiline: true },
    ],
  },
];

export default function AdminContentPage() {
  const [content, setContent] = useState<ContentMap>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/content').then(r => r.json()).then(data => {
      setContent(data || {});
      setLoading(false);
    });
  }, []);

  const set = (key: string, value: string) => setContent(p => ({ ...p, [key]: value }));

  const save = async () => {
    setSaving(true);
    setError('');
    const res = await fetch('/api/content', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(content),
    });
    setSaving(false);
    if (res.ok) {
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } else {
      const d = await res.json();
      setError(d.error || 'שגיאה בשמירה');
    }
  };

  const inputBase = 'w-full px-4 py-2.5 rounded-xl text-sm outline-none bg-gray-50 focus:bg-white transition-all';
  const inputStyle = { border: '1.5px solid #e5e7eb', fontFamily: 'Heebo, sans-serif' };

  return (
    <div className="p-6 max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black" style={{ color: 'var(--navy)' }}>✏️ עריכת תוכן האתר</h1>
          <p className="text-gray-400 text-sm mt-0.5">שינויים יופיעו באתר מיד לאחר השמירה</p>
        </div>
        <button onClick={save} disabled={saving || loading}
          className="flex items-center gap-2 text-sm font-bold px-5 py-2.5 rounded-xl text-white transition-all hover:brightness-110 disabled:opacity-60"
          style={{ background: saved ? '#059669' : 'var(--navy)' }}>
          {saving ? '⏳ שומר...' : saved ? '✅ נשמר!' : '💾 שמור הכל'}
        </button>
      </div>

      {error && <div className="mb-4 px-4 py-3 rounded-xl text-sm font-medium text-red-700 bg-red-50 border border-red-200">⚠️ {error}</div>}

      {loading ? (
        <div className="text-center py-20 text-gray-400">⏳ טוען תוכן...</div>
      ) : (
        <div className="flex flex-col gap-5">
          {SECTIONS.map(section => (
            <section key={section.title} className="bg-white rounded-2xl shadow-card p-6">
              <h2 className="font-black text-sm mb-5 pb-3 border-b border-gray-100 flex items-center gap-2" style={{ color: 'var(--navy)' }}>
                <span>{section.icon}</span> {section.title}
              </h2>
              <div className="flex flex-col gap-4">
                {section.fields.map(field => (
                  <div key={field.key}>
                    <label className="block text-xs font-bold text-gray-600 mb-1.5">{field.label}</label>
                    {field.multiline ? (
                      <textarea
                        className={inputBase}
                        style={{ ...inputStyle, minHeight: 80, resize: 'vertical' }}
                        value={content[field.key] ?? ''}
                        onChange={e => set(field.key, e.target.value)}
                        placeholder={field.placeholder}
                      />
                    ) : (
                      <input
                        className={inputBase}
                        style={inputStyle}
                        value={content[field.key] ?? ''}
                        onChange={e => set(field.key, e.target.value)}
                        placeholder={field.placeholder}
                      />
                    )}
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Preview hint */}
      <div className="mt-5 bg-blue-50 rounded-xl p-4 text-sm text-blue-700 border border-blue-100">
        💡 לאחר השמירה עדכן את דף הבית לצפייה בשינויים. מומלץ לפתוח את האתר בטאב נפרד.
      </div>

      {/* Sticky save on mobile */}
      <div className="sticky bottom-6 mt-5 md:hidden">
        <button onClick={save} disabled={saving}
          className="w-full py-4 rounded-2xl font-black text-base text-white transition-all hover:brightness-110 shadow-card-hover disabled:opacity-60"
          style={{ background: saved ? '#059669' : 'var(--navy)' }}>
          {saving ? '⏳ שומר...' : saved ? '✅ נשמר!' : '💾 שמור הכל'}
        </button>
      </div>
    </div>
  );
}
