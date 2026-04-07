'use client';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useCart } from '@/lib/store';

export default function CartPage() {
  const { items, removeItem, updateQty, total, count } = useCart();
  const subtotal = total();
  const shipping = subtotal >= 500 ? 0 : 35;
  const grandTotal = subtotal + shipping;

  if (items.length === 0) {
    return (
      <>
        <Navbar />
        <main className="max-w-[600px] mx-auto px-4 py-20 text-center">
          <div className="text-7xl mb-5">🛒</div>
          <h2 className="text-2xl font-black mb-3" style={{ color: 'var(--navy)' }}>העגלה ריקה</h2>
          <p className="text-gray-500 mb-8">עדיין לא הוספת מוצרים לעגלה</p>
          <Link
            href="/products"
            className="inline-block font-bold px-8 py-3.5 rounded-full text-white transition-all hover:brightness-110"
            style={{ background: 'var(--navy)' }}
          >
            🛍️ לקניות עכשיו
          </Link>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="max-w-[1000px] mx-auto px-4 sm:px-6 py-10">
        <h1 className="text-3xl font-black mb-8" style={{ color: 'var(--navy)' }}>🛒 עגלת הקניות</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Items */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            {items.map((item) => (
              <div
                key={`${item.id}-${item.size}-${item.colorName}`}
                className="bg-white rounded-2xl p-4 shadow-card flex gap-4 items-center"
              >
                <div
                  className="w-16 h-16 rounded-xl flex items-center justify-center text-3xl flex-shrink-0"
                  style={{ background: 'linear-gradient(135deg,#f1f5f9,#e2e8f0)' }}
                >
                  {item.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-sm text-gray-800 truncate">{item.name}</h3>
                  <p className="text-xs text-gray-400 mt-0.5">
                    מידה: {item.size} · צבע: {item.colorName}
                    {item.branding ? ` · ${item.branding}` : ''}
                  </p>
                  <p className="text-xs font-bold mt-1" style={{ color: 'var(--gold)' }}>₪{item.price} לפריט</p>

                  {/* Qty controls */}
                  <div className="flex items-center gap-3 mt-2">
                    <div className="flex items-center rounded-lg overflow-hidden" style={{ border: '1px solid #e5e7eb' }}>
                      <button
                        onClick={() => updateQty(item.id, item.size, -1)}
                        className="w-8 h-8 flex items-center justify-center text-lg hover:bg-gray-100 transition-colors font-medium"
                        style={{ color: 'var(--navy)' }}
                      >−</button>
                      <span className="w-8 text-center font-bold text-sm">{item.qty}</span>
                      <button
                        onClick={() => updateQty(item.id, item.size, 1)}
                        className="w-8 h-8 flex items-center justify-center text-lg hover:bg-gray-100 transition-colors font-medium"
                        style={{ color: 'var(--navy)' }}
                      >+</button>
                    </div>
                    <button
                      onClick={() => removeItem(item.id, item.size)}
                      className="text-xs text-gray-400 hover:text-red-500 transition-colors"
                    >
                      ✕ הסר
                    </button>
                  </div>
                </div>
                <div className="text-left flex-shrink-0">
                  <p className="text-lg font-black" style={{ color: 'var(--navy)' }}>₪{item.price * item.qty}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl p-6 shadow-card sticky top-28">
              <h2 className="font-black text-lg mb-5" style={{ color: 'var(--navy)' }}>סיכום הזמנה</h2>

              <div className="flex justify-between text-sm text-gray-600 mb-2">
                <span>סכום ביניים ({count()} פריטים)</span>
                <span>₪{subtotal}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600 mb-4">
                <span>משלוח</span>
                <span className={shipping === 0 ? 'text-green-600 font-bold' : ''}>{shipping === 0 ? 'חינם ✓' : `₪${shipping}`}</span>
              </div>

              {shipping > 0 && (
                <div
                  className="text-xs rounded-lg px-3 py-2 mb-4"
                  style={{ background: 'var(--gold-pale)', color: 'var(--gold)' }}
                >
                  הוסף עוד ₪{500 - subtotal} לקבלת משלוח חינם
                </div>
              )}

              <div
                className="flex justify-between font-black text-lg pt-3 mb-5"
                style={{ borderTop: '2px solid #f1f5f9', color: 'var(--navy)' }}
              >
                <span>סה"כ לתשלום</span>
                <span>₪{grandTotal}</span>
              </div>

              <Link
                href="/checkout"
                className="block w-full text-center font-black text-base py-4 rounded-2xl text-white transition-all hover:brightness-110 mb-3"
                style={{ background: 'var(--navy)' }}
              >
                המשך לתשלום →
              </Link>
              <Link
                href="/products"
                className="block w-full text-center font-semibold text-sm py-3 rounded-2xl text-gray-600 transition-all hover:bg-gray-100"
                style={{ border: '1.5px solid #e5e7eb' }}
              >
                המשך בקניות
              </Link>

              <div className="flex items-center justify-center gap-2 mt-5 text-xs text-gray-400">
                <span>🔒</span>
                <span>תשלום מאובטח SSL</span>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
