import { supabaseAdmin } from '@/lib/supabase-admin';
import Link from 'next/link';
import ProductsClient from './ProductsClient';

export default async function AdminProductsPage() {
  const { data: products, error } = await supabaseAdmin
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return <div className="p-6 text-red-500">שגיאה בטעינת מוצרים: {error.message}</div>;
  }

  return (
    <div className="p-6 max-w-6xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black" style={{ color: 'var(--navy)' }}>📦 ניהול מוצרים</h1>
          <p className="text-gray-400 text-sm mt-0.5">{products?.length ?? 0} מוצרים במערכת</p>
        </div>
        <Link
          href="/admin/products/new"
          className="flex items-center gap-2 text-sm font-bold px-4 py-2.5 rounded-xl text-white transition-all hover:brightness-110"
          style={{ background: 'var(--navy)' }}
        >
          + הוסף מוצר
        </Link>
      </div>
      <ProductsClient initialProducts={products ?? []} />
    </div>
  );
}
