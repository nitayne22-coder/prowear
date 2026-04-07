import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { requireAdmin } from '@/lib/auth';

// GET /api/content  — public, returns all key-value pairs as object
export async function GET() {
  const { data, error } = await supabaseAdmin.from('site_content').select('key,value');
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const map: Record<string, string> = {};
  (data || []).forEach((row: { key: string; value: string }) => { map[row.key] = row.value; });
  return NextResponse.json(map);
}

// PATCH /api/content  — admin only, body: { key: value, ... }
export async function PATCH(req: NextRequest) {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: 'Unauthorized' }, { status: 401 }); }
  const body: Record<string, string> = await req.json();

  const upserts = Object.entries(body).map(([key, value]) => ({ key, value }));
  const { error } = await supabaseAdmin
    .from('site_content')
    .upsert(upserts, { onConflict: 'key' });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
