import { supabaseAdmin } from '@/lib/supabase-admin';
import Link from 'next/link';

async function getStats() {
  const [products, reviews, inquiries, newInquiries] = await Promise.all([
    supabaseAdmin.from('products').select('id', { count: 'exact', head: true }).eq('active', true),
    supabaseAdmin.from('reviews').select('id', { count: 'exact', head: true }),
    supabaseAdmin.from('inquiries').select('id', { count: 'exact', head: true }),
    supabaseAdmin.from('inquiries').select('id', { count: 'exact', head: true }).eq('status', 'new'),
  ]);
  return {
    products: products.count ?? 0,
    reviews: reviews.count ?? 0,
    inquiries: inquiries.count ?? 0,
    newInquiries: newInquiries.count ?? 0,
  };
}

async function getRecentInquiries() {
  const { data } = await supabaseAdmin
    .from('inquiries').select('*').order('created_at', { ascending: false }).limit(5);
  return data ?? [];
}

const statusLabel: Record<string, string> = { new: 'חדש', in_progress: 'בטיפול', done: 'טופל' };
const statusStyle: Record<string, React.CSSProperties> = {
  new: { background: '#fef3c7', color: '#92400e' },
  in_progress: { background: '#dbeafe', color: '#1e40af' },
  done: { background: '#d1fae5', color: '#065f46' },
};

export default async function AdminDashboard() {
  const [stats, recentInquiries] = await Promise.all([getStats(), getRecentInquiries()]);

  const statCards = [
    { label: 'מוצרים פעילים', val: stats.products, icon: '📦', href: '/admin/products' },
    { label: 'ביקורות', val: stats.reviews, icon: '⭐', href: '/admin/reviews' },
    { label: 'פניות בסה"כ', val: stats.inquiries, icon: '💬', href: '/admin/inquiries' },
    { label: 'פניות חדשות', val: stats.newInquiries, icon: '🆕', href: '/admin/inquiries?status=new', highlight: stats.newInquiries > 0 },
  ];

  return (
    <div className="p-6 max-w-5xl">
      <div className="flex items-center justify-between mb-7">
        <div>
          <h1 className="text-2xl font-black" style={{ color: 'var(--navy)' }}>📊 דשבורד</h1>
          <p className="text-gray-400 text-sm mt-0.5">
            {new Date().toLocaleDateString('he-IL', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <Link href="/admin/products/new" className="text-sm font-bold px-4 py-2.5 rounded-xl text-white transition-all hover:brightness-110" style={{ background: 'var(--navy)' }}>
          + מוצר חדש
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((s) => (
          <Link key={s.label} href={s.href}>
            <div className={`bg-white rounded-2xl p-5 shadow-card hover:shadow-card-hover transition-all hover:-translate-y-0.5 cursor-pointer ${s.highlight ? 'ring-2 ring-amber-400' : ''}`}>
              <div className="flex items-start justify-between mb-2">
                <p className="text-xs text-gray-400 font-semibold leading-tight">{s.label}</p>
                <span className="text-xl">{s.icon}</span>
              </div>
              <p className="text-3xl font-black" style={{ color: s.highlight ? '#92400e' : 'var(--navy)' }}>{s.val}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-card overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
          <p className="font-black text-sm" style={{ color: 'var(--navy)' }}>📥 פניות אחרונות</p>
          <Link href="/admin/inquiries" className="text-xs font-bold text-gray-400 hover:text-gray-700 transition-colors">לכל הפניות ←</Link>
        </div>
        {recentInquiries.length === 0 ? (
          <p className="text-center text-gray-400 text-sm py-10">אין פניות עדיין</p>
        ) : (
          <table className="w-full text-right">
            <thead><tr style={{ background: '#f8fafc' }}>
              {['שם', 'נושא', 'תאריך', 'סטטוס', ''].map((h) => (
                <th key={h} className="px-5 py-3 text-xs font-bold text-gray-400 uppercase">{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {recentInquiries.map((inq) => (
                <tr key={inq.id} className="border-t border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3.5 text-sm font-bold text-gray-800">{inq.name}</td>
                  <td className="px-5 py-3.5 text-sm text-gray-500 max-w-[200px] truncate">{inq.subject}</td>
                  <td className="px-5 py-3.5 text-xs text-gray-400">{new Date(inq.created_at).toLocaleDateString('he-IL')}</td>
                  <td className="px-5 py-3.5">
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={statusStyle[inq.status]}>{statusLabel[inq.status]}</span>
                  </td>
                  <td className="px-5 py-3.5">
                    <Link href={`/admin/inquiries?id=${inq.id}`} className="text-xs font-bold text-blue-600 hover:underline">פתח</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
        {[
          { href: '/admin/products/new', label: 'הוסף מוצר', icon: '📦' },
          { href: '/admin/reviews', label: 'נהל ביקורות', icon: '⭐' },
          { href: '/admin/content', label: 'ערוך תוכן', icon: '✏️' },
          { href: '/', label: 'צפה באתר', icon: '🌐' },
        ].map((q) => (
          <Link key={q.href} href={q.href} className="bg-white rounded-xl p-4 flex items-center gap-3 shadow-card hover:shadow-card-hover transition-all hover:-translate-y-0.5 text-sm font-bold text-gray-700">
            <span className="text-xl">{q.icon}</span>{q.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
