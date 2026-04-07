import type { Metadata } from 'next';
import './globals.css';
import Providers from '@/components/Providers';

export const metadata: Metadata = {
  title: 'ProWear – ביגוד תעסוקתי ומיתוג עסקי | ישראל',
  description: 'ספק מוביל לביגוד עבודה, ביגוד ממותג ומוצרי פרסום לעסקים בישראל. הדפסה, רקמה והתאמה אישית. משלוח מהיר לכל הארץ.',
  keywords: 'ביגוד עבודה, ביגוד ממותג, מוצרי פרסום, חולצות עם לוגו, ציוד בטיחות, הדפסה על בגדים',
  openGraph: {
    title: 'ProWear – ביגוד תעסוקתי ומיתוג',
    description: 'ביגוד עבודה ומוצרי פרסום איכותיים לעסקים בישראל',
    locale: 'he_IL',
    type: 'website',
  },
  alternates: {
    canonical: 'https://prowear.co.il',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Heebo:wght@300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body className="font-heebo bg-gray-100 antialiased" dir="rtl">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
