import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Link from 'next/link';

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main>
        {/* Hero */}
        <div className="hero-gradient py-20 text-center text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-[0.03]"
            style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '28px 28px' }} />
          <div className="relative z-10 max-w-2xl mx-auto px-4">
            <div className="text-6xl mb-5">🏢</div>
            <h1 className="text-4xl font-black mb-4">אודות <span style={{ color: 'var(--gold)' }}>ProWear</span></h1>
            <p className="text-white/70 text-lg leading-relaxed">
              מאז 2008 אנו מספקים ביגוד תעסוקתי ומוצרי מיתוג לאלפי עסקים בישראל. ביגוד מקצועי הוא לא רק כיסוי – הוא ביטוי לזהות המותג שלך.
            </p>
          </div>
        </div>

        {/* Story */}
        <section className="max-w-[1100px] mx-auto px-4 sm:px-6 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-xs font-bold tracking-widest uppercase mb-3" style={{ color: 'var(--gold)' }}>הסיפור שלנו</p>
              <h2 className="text-3xl font-black mb-5" style={{ color: 'var(--navy)' }}>מחברה קטנה לספק הביגוד המוביל בישראל</h2>
              <p className="text-gray-600 text-base leading-relaxed mb-4">
                ProWear נוסדה בשנת 2008 על ידי שני שותפים עם חזון פשוט: לספק ביגוד תעסוקתי איכותי עם שירות מעולה ומחירים תחרותיים.
              </p>
              <p className="text-gray-600 text-base leading-relaxed mb-4">
                לאחר 15 שנה, אנו גאים לשרת יותר מ-2,500 עסקים ברחבי ישראל – מסטארטאפים קטנים ועד חברות ענק, מחברות בנייה ועד רשתות מסחר.
              </p>
              <p className="text-gray-600 text-base leading-relaxed">
                אנחנו מאמינים שכל עסק מגיע לביגוד שמייצג אותו בצורה הטובה ביותר. לכן אנו מציעים מגוון רחב של מוצרים, שיטות מיתוג, ושירות אישי לכל לקוח.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { num: '15+', label: 'שנות ניסיון' },
                { num: '2,500+', label: 'לקוחות עסקיים' },
                { num: '200+', label: 'מוצרים בקטלוג' },
                { num: '100%', label: 'שביעות רצון' },
              ].map((s) => (
                <div key={s.label} className="bg-white rounded-2xl p-6 text-center shadow-card">
                  <div className="text-3xl font-black mb-1" style={{ color: 'var(--navy)' }}>{s.num}</div>
                  <div className="text-sm text-gray-500">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-16" style={{ background: '#f0f4f8' }}>
          <div className="max-w-[1100px] mx-auto px-4 sm:px-6">
            <div className="text-center mb-10">
              <p className="text-xs font-bold tracking-widest uppercase mb-3" style={{ color: 'var(--gold)' }}>למה לבחור בנו</p>
              <h2 className="text-3xl font-black" style={{ color: 'var(--navy)' }}>
                היתרונות <span style={{ color: 'var(--gold)' }}>שלנו</span>
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { icon: '🏆', title: '15 שנות ניסיון', desc: 'ניסיון עשיר בתחום הביגוד התעסוקתי ומוצרי הפרסום לעסקים בכל הגדלים.' },
                { icon: '🖨️', title: 'טכנולוגיה מתקדמת', desc: 'מכונות הדפסה ורקמה מהמתקדמות ביותר. איכות גבוהה ועמידות לאורך זמן.' },
                { icon: '🚚', title: 'משלוח מהיר', desc: 'אספקה תוך 48-72 שעות ברוב המקרים. משלוח לכל הארץ בשירות אמין.' },
                { icon: '💰', title: 'מחירים תחרותיים', desc: 'הנחות כמות משמעותיות. ככל שמזמינים יותר – המחיר לפריט יורד.' },
                { icon: '🎨', title: 'עיצוב חינם', desc: 'צוות המעצבים שלנו יעצב עבורך את הלוגו על המוצר ללא עלות נוספת.' },
                { icon: '✅', title: 'אחריות מלאה', desc: 'כל מוצר מגיע עם אחריות מלאה. לא מרוצה? נחזיר לך את הכסף.' },
              ].map((f) => (
                <div key={f.title} className="bg-white rounded-2xl p-6 shadow-card text-center hover:shadow-card-hover transition-all hover:-translate-y-1">
                  <div className="text-4xl mb-4">{f.icon}</div>
                  <h3 className="font-black text-base mb-2" style={{ color: 'var(--navy)' }}>{f.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="max-w-[1100px] mx-auto px-4 sm:px-6 py-16">
          <div className="bg-white rounded-3xl p-10 shadow-card text-center">
            <div className="text-5xl mb-4">🤝</div>
            <h2 className="text-3xl font-black mb-4" style={{ color: 'var(--navy)' }}>מוכן להתחיל?</h2>
            <p className="text-gray-500 text-base max-w-lg mx-auto mb-8">
              בוא נעבוד יחד! צור קשר לקבלת הצעת מחיר מותאמת אישית לעסק שלך.
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              <Link href="/products" className="inline-block font-bold px-8 py-3.5 rounded-full text-white transition-all hover:brightness-110" style={{ background: 'var(--navy)' }}>
                🛍️ לקניות
              </Link>
              <Link href="/contact" className="inline-block font-bold px-8 py-3.5 rounded-full transition-all hover:brightness-105" style={{ background: 'var(--gold)', color: 'var(--navy)' }}>
                📋 הצעת מחיר
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
