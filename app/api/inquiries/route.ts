import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { requireAdmin } from '@/lib/auth';

// GET /api/inquiries  — admin only
export async function GET(req: NextRequest) {
  try { await requireAdmin(); } catch { return NextResponse.json({ error: 'Unauthorized' }, { status: 401 }); }
  const status = new URL(req.url).searchParams.get('status');
  let query = supabaseAdmin.from('inquiries').select('*').order('created_at', { ascending: false });
  if (status) query = query.eq('status', status);
  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

// POST /api/inquiries  — public (contact form submission)
export async function POST(req: NextRequest) {
  const body = await req.json();

  // Validate
  if (!body.name?.trim()) return NextResponse.json({ error: 'שם חובה' }, { status: 400 });
  if (!body.email?.match(/^[^@]+@[^@]+\.[^@]+$/)) return NextResponse.json({ error: 'אימייל לא תקין' }, { status: 400 });
  if (!body.message?.trim()) return NextResponse.json({ error: 'הודעה חובה' }, { status: 400 });

  const { data, error } = await supabaseAdmin.from('inquiries').insert([{
    name: body.name.trim(),
    company: body.company?.trim() || null,
    email: body.email.trim().toLowerCase(),
    phone: body.phone?.trim() || null,
    subject: body.subject?.trim() || 'כללי',
    message: body.message.trim(),
    status: 'new',
  }]).select().single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data, { status: 201 });
}
