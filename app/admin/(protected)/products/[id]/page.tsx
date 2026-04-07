import { supabaseAdmin } from '@/lib/supabase-admin';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import ProductForm from '../ProductForm';

export default async function EditProductPage({ params }: { params: { id: string } }) {
  const { data: product, error } = await supabaseAdmin
    .from('products').select('*').eq('id', params.id).single();

  if (error || !product) notFound();

  return (
    <div className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/products" className="text-gray-400 hover:text-gray-600 transition-colors text-lg">←</Link>
        <div>
          <h1 className="text-2xl font-black" style={{ color: 'var(--navy)' }}>✏️ עריכת מוצר</h1>
          <p className="text-gray-400 text-sm mt-0.5">{product.name}</p>
        </div>
        <div className="mr-auto">
          <Link
            href={`/product/${product.slug}`}
            target="_blank"
            className="text-xs font-bold text-gray-400 hover:text-[--navy] transition-colors flex items-center gap-1"
          >
            🔗 צפה בדף המוצר
          </Link>
        </div>
      </div>
      <ProductForm mode="edit" initial={product} />
    </div>
  );
}
