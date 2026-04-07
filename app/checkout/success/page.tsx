'use client';
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

function SuccessContent() {
  const params = useSearchParams();
  const orderNum = params.get('order') || '#00000';

  return (
    <div className="max-w-[540px] mx-auto px-4 py-20 text-center">
      <div
        className="w-24 h-24 rounded-full flex items-center justify-center text-5xl mx-auto mb-6"
        style={{ background: 'linear-gradient(135deg,#059669,#10b981)' }}
      >
        ✅
      </div>
      <h1 className="text-3xl font-black mb-3" style={{ color: 'var(--navy)' }}>ההזמנה התקבלה!</h1>
      <p className="text-gray-500 text-base leading-relaxed mb-8">
        תודה רבה! ההזמנה שלך התקבלה בהצלחה. שלחנו אישור לאימייל שלך. נציג ייצור איתך קשר בקרוב לאישור פרטי המיתוג.
      </p>

      <div className="bg-white rounded-2xl p-6 shadow-card mb-8 text-right">
        <div className="flex justify-between items-center mb-3">
          <span className="text-sm text-gray-500">מספר הזמנה</span>
          <span className="font-black text-base" style={{ color: 'var(--navy)' }}>{orderNum}</span>
        </div>
        <div className="flex justify-between items-center mb-3">
          <span className="text-sm text-gray-500">זמן אספקה משוער</span>
          <span className="font-bold text-sm text-gray-700">3–5 ימי עסקים</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-500">סטטוס</span>
          <span className="text-xs font-bold px-3 py-1 rounded-full" style={{ background: '#d1fae5', color: '#065f46' }}>
            ✓ התקבל ומעובד
          </span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link
          href="/"
          className="inline-block font-bold px-8 py-3.5 rounded-full text-white transition-all hover:brightness-110"
          style={{ background: 'var(--navy)' }}
        >
          חזרה לדף הבית
        </Link>
        <a
          href="https://wa.me/972501234567"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block font-bold px-8 py-3.5 rounded-full text-white transition-all hover:brightness-110"
          style={{ background: '#25d366' }}
        >
          💬 שאלות? וואטסאפ
        </a>
      </div>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <>
      <Navbar />
      <main>
        <Suspense fallback={<div className="py-20 text-center text-gray-400">טוען...</div>}>
          <SuccessContent />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
