# ProWear – ממשק ניהול מלא + Supabase 🏷️

## ארכיטקטורה שנבחרה

**Supabase** (PostgreSQL + Auth + Storage) עם **Next.js 14 App Router**

**למה Supabase?**
- מסד נתונים, אימות, ואחסון קבצים – הכל בשירות אחד
- Tier חינמי נדיב (500MB DB, 1GB Storage, 50K auth users)
- תאימות מושלמת עם Next.js 14 SSR ו-Server Components
- RLS (Row Level Security) מובנה – אבטחה ללא קוד נוסף

---

## 📋 קבצים שהשתנו / נוספו

### קבצים חדשים
| קובץ | תיאור |
|------|-------|
| `types/index.ts` | טייפים משותפים – Product, Review, Inquiry, SiteContent |
| `supabase/migration.sql` | **הרץ ב-Supabase SQL Editor** – יוצר טבלאות, RLS, ונתוני seed |
| `lib/supabase.ts` | Supabase client לדפדפן (anon key) |
| `lib/supabase-admin.ts` | Supabase client לשרת (service role – bypasses RLS) |
| `lib/auth.ts` | `requireAdmin()` – מגן על נתיבי Admin, מפנה ל-login |
| `app/api/products/route.ts` | GET רשימת מוצרים / POST מוצר חדש |
| `app/api/products/[id]/route.ts` | GET / PATCH / DELETE מוצר בודד |
| `app/api/reviews/route.ts` | GET ביקורות / POST ביקורת חדשה |
| `app/api/reviews/[id]/route.ts` | PATCH / DELETE ביקורת |
| `app/api/inquiries/route.ts` | POST פנייה (טופס ציבורי) / GET רשימה (admin) |
| `app/api/inquiries/[id]/route.ts` | PATCH סטטוס+הערות / DELETE |
| `app/api/content/route.ts` | GET תוכן האתר / PATCH עדכון |
| `app/api/upload/route.ts` | העלאת תמונות ל-Supabase Storage |
| `app/api/auth/login/route.ts` | התחברות admin |
| `app/api/auth/logout/route.ts` | התנתקות |
| `app/admin/layout.tsx` | מגן auth על כל דפי admin |
| `app/admin/AdminShell.tsx` | Sidebar + ניווט + כפתור התנתקות |
| `app/admin/login/page.tsx` | דף התחברות |
| `app/admin/page.tsx` | דשבורד עם סטטיסטיקות חיות מה-DB |
| `app/admin/products/page.tsx` | רשימת מוצרים + toggle פעיל/לא פעיל |
| `app/admin/products/ProductsClient.tsx` | טבלת מוצרים אינטראקטיבית |
| `app/admin/products/ProductForm.tsx` | טופס יצירה/עריכה מלא |
| `app/admin/products/new/page.tsx` | דף יצירת מוצר חדש |
| `app/admin/products/[id]/page.tsx` | דף עריכת מוצר קיים |
| `app/admin/reviews/page.tsx` | ניהול ביקורות – הוסף/ערוך/הסתר/מחק |
| `app/admin/inquiries/page.tsx` | ניהול פניות – סטטוס, הערות, quick actions |
| `app/admin/content/page.tsx` | עריכת תוכן דף הבית חי |
| `.env.example` | תבנית משתני סביבה |

### קבצים שהוחלפו
| קובץ | מה השתנה |
|------|---------|
| `app/page.tsx` | קורא מוצרים, ביקורות ותוכן מה-DB |
| `app/contact/page.tsx` | שומר פניות ל-DB |
| `app/products/page.tsx` | מביא מוצרים מ-API |
| `app/product/[slug]/page.tsx` | מביא מוצר מ-API |
| `components/ProductCard.tsx` | עובד עם טיפוסי DB (id: string, image_url) |
| `lib/store.ts` | id: string במקום number |
| `package.json` | הוסף @supabase/supabase-js, @supabase/ssr |

---

## 🚀 הגדרה ראשונית – שלב אחר שלב

### שלב 1 – צור פרויקט Supabase
1. לך ל-[supabase.com](https://supabase.com) → **New Project**
2. בחר שם, סיסמה ואזור (EU West מומלץ לישראל)
3. המתן ~2 דקות לאתחול

### שלב 2 – הרץ את ה-Migration
1. בפרויקט Supabase שלך → **SQL Editor**
2. העתק את כל תוכן `supabase/migration.sql`
3. לחץ **Run** – ייצור את הטבלאות, RLS, ו-5 מוצרי seed

### שלב 3 – צור Storage Bucket לתמונות
1. ב-Supabase → **Storage** → **New Bucket**
2. שם: `product-images`
3. ✅ סמן **Public bucket**
4. לחץ **Save**

### שלב 4 – צור משתמש Admin
1. ב-Supabase → **Authentication** → **Users** → **Add User**
2. הכנס אימייל וסיסמה חזקה
3. **שמור את הפרטים** – תשתמש בהם להתחברות

### שלב 5 – הגדר משתני סביבה
```bash
cp .env.example .env.local
```
מלא בפרטים מ-Supabase → **Settings** → **API**:
```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGci...
```

### שלב 6 – התקן ו-הרץ
```bash
npm install
npm run dev
```
פתח [http://localhost:3000](http://localhost:3000)

### שלב 7 – כניסה לניהול
לך ל-[http://localhost:3000/admin/login](http://localhost:3000/admin/login)
והתחבר עם הפרטים שיצרת בשלב 4.

---

## 🌐 פריסה ל-Vercel

### שלב 1 – Push ל-GitHub
```bash
git add .
git commit -m "ProWear v2 – Admin + Supabase"
git push
```

### שלב 2 – Import ב-Vercel
1. [vercel.com](https://vercel.com) → **New Project** → בחר ה-repo
2. בסעיף **Environment Variables** הוסף את 3 המשתנים:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
3. לחץ **Deploy**

### שלב 3 – עדכן Supabase לדומיין שלך
ב-Supabase → **Authentication** → **URL Configuration**:
- **Site URL**: `https://your-domain.vercel.app`
- **Redirect URLs**: `https://your-domain.vercel.app/**`

---

## 🔐 אבטחה

- כל נתיבי `/admin/*` מוגנים ע"י `requireAdmin()` ב-Server Component
- ה-service role key לעולם לא נשלח לדפדפן
- ה-anon key בטוח לחשיפה כי RLS מגבילה גישה ב-DB
- RLS policies: קרא ציבורי למוצרים/ביקורות, כתיבה רק ל-service_role

---

## 🛠️ הוספת תכונות עתידיות

### מסד נתונים הזמנות
```sql
-- הוסף ב-Supabase SQL Editor
create table orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_email text not null,
  items jsonb not null,
  total numeric(10,2) not null,
  status text default 'pending',
  created_at timestamptz default now()
);
```

### אימיילים אוטומטיים (Resend)
```bash
npm install resend
```
```typescript
// app/api/inquiries/route.ts – אחרי ה-insert
import { Resend } from 'resend';
const resend = new Resend(process.env.RESEND_API_KEY);
await resend.emails.send({
  from: 'ProWear <orders@prowear.co.il>',
  to: body.email,
  subject: 'קיבלנו את פנייתך!',
  html: `<p>שלום ${body.name}, נחזור אליך בקרוב.</p>`,
});
```

### תשלומים (Cardcom)
```typescript
// app/api/payment/route.ts
const res = await fetch('https://secure.cardcom.solutions/api/v11/Token/CreateTerminalToken', {
  method: 'POST',
  body: JSON.stringify({
    TerminalNumber: process.env.CARDCOM_TERMINAL,
    UserName: process.env.CARDCOM_USER,
    Amount: amount,
    SuccessRedirectUrl: `${process.env.NEXT_PUBLIC_SITE_URL}/checkout/success`,
  }),
});
```

---

## 📞 תמיכה
- 📧 info@prowear.co.il
- 📖 [Supabase Docs](https://supabase.com/docs)
- 📖 [Next.js 14 Docs](https://nextjs.org/docs)

---
*ProWear v2.0 · Next.js 14 · TypeScript · Supabase · RTL Hebrew*
