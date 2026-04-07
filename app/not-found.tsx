import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="flex flex-col items-center justify-center py-28 px-4 text-center">
        <div className="text-8xl mb-6">🔍</div>
        <h1 className="text-5xl font-black mb-4" style={{ color: 'var(--navy)' }}>404</h1>
        <h2 className="text-2xl font-bold text-gray-600 mb-3">הדף לא נמצא</h2>
        <p className="text-gray-400 mb-8 max-w-sm">נראה שהדף שחיפשת לא קיים. אולי הקישור שגוי, או שהדף הוסר.</p>
        <div className="flex gap-3 flex-wrap justify-center">
          <Link href="/" className="inline-block font-bold px-8 py-3.5 rounded-full text-white transition-all hover:brightness-110" style={{ background: 'var(--navy)' }}>
            🏠 לדף הבית
          </Link>
          <Link href="/products" className="inline-block font-bold px-8 py-3.5 rounded-full transition-all hover:brightness-105" style={{ background: 'var(--gold)', color: 'var(--navy)' }}>
            🛍️ למוצרים
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
