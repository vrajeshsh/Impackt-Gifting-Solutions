import { NextRequest, NextResponse } from 'next/server';
import {
  getAdminContext,
  getInventoryCapabilities,
  parseInventoryBody,
  withInventoryCaps,
} from '@/lib/inventory';

export const dynamic = 'force-dynamic';

export async function GET() {
  const { supabase, error } = await getAdminContext();
  if (error) return error;

  const capabilities = await getInventoryCapabilities(supabase);

  const { data, error: fetchError } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });

  if (fetchError) {
    return NextResponse.json({ error: fetchError.message }, { status: 500 });
  }

  return NextResponse.json({ items: data ?? [], capabilities });
}

export async function POST(request: NextRequest) {
  const { supabase, error } = await getAdminContext();
  if (error) return error;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const parsed = parseInventoryBody(body, 'create');
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const capabilities = await getInventoryCapabilities(supabase);
  const row = withInventoryCaps(parsed.value, capabilities, true);

  const { data, error: insertError } = await supabase
    .from('products')
    .insert(row)
    .select('*')
    .single();

  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 400 });
  }

  return NextResponse.json({ item: data }, { status: 201 });
}