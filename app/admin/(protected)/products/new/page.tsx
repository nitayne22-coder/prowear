import Link from 'next/link';
import ProductForm from '../ProductForm';

export default function NewProductPage() {
  return (
    <div className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/products" className="text-gray-400 hover:text-gray-600 transition-colors">←</Link>
        <h1 className="text-2xl font-black" style={{ color: 'var(--navy)' }}>📦 מוצר חדש</h1>
      </div>
      <ProductForm mode="new" />
    </div>
  );
}
