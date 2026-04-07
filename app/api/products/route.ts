import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { requireAdmin } from '@/lib/auth';

// GET /api/products  — public, returns active products
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const cat = searchParams.get('cat');
  const all = searchParams.get('all'); // admin: include inactive

  let query = supabaseAdmin.from('products').select('*').order('created_at', { ascending: false });
  if (!all) query = query.eq('active', true);
  if (cat && cat !== 'all') query = query.eq('cat', cat);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

// POST /api/products  — admin only, create new product
export async function POST(req: NextRequest) {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: 'Unauthorized' }, { status: 401 }); }

  const body = await req.json();

  const { data, error } = await supabaseAdmin.from('products').insert([sanitize(body)]).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data, { status: 201 });
}

function sanitize(b: Record<string, unknown>) {
  return {
    slug: String(b.slug || '').toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, ''),
    name: String(b.name || ''),
    sub: String(b.sub || ''),
    cat: b.cat,
    price: Number(b.price) || 0,
    orig_price: b.orig_price ? Number(b.orig_price) : null,
    emoji: String(b.emoji || '👕'),
    image_url: b.image_url || null,
    colors: Array.isArray(b.colors) ? b.colors : [],
    color_names: Array.isArray(b.color_names) ? b.color_names : [],
    sizes: Array.isArray(b.sizes) ? b.sizes : [],
    badge: b.badge || null,
    rating: Number(b.rating) || 4.5,
    review_count: Number(b.review_count) || 0,
    description: String(b.description || ''),
    features: Array.isArray(b.features) ? b.features : [],
    bulk_prices: Array.isArray(b.bulk_prices) ? b.bulk_prices : [],
    brandable: Boolean(b.brandable),
    active: b.active !== false,
  };
}
