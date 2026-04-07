import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { requireAdmin } from '@/lib/auth';

// GET /api/reviews  — public: visible only; admin: all
export async function GET(req: NextRequest) {
  const all = new URL(req.url).searchParams.get('all');
  let query = supabaseAdmin.from('reviews').select('*').order('created_at', { ascending: false });
  if (!all) query = query.eq('visible', true);
  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

// POST /api/reviews  — admin only
export async function POST(req: NextRequest) {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: 'Unauthorized' }, { status: 401 }); }
  const body = await req.json();
  const { data, error } = await supabaseAdmin.from('reviews').insert([{
    product_id: body.product_id || null,
    reviewer_name: String(body.reviewer_name || ''),
    company: body.company || null,
    text: String(body.text || ''),
    rating: Math.min(5, Math.max(1, Number(body.rating) || 5)),
    visible: body.visible !== false,
  }]).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data, { status: 201 });
}
