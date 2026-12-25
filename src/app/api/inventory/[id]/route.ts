import { NextRequest, NextResponse } from 'next/server';
import {
  getAdminContext,
  getInventoryCapabilities,
  isUuid,
  parseInventoryBody,
  withInventoryCaps,
} from '@/lib/inventory';

export const dynamic = 'force-dynamic';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { supabase, error } = await getAdminContext();
  if (error) return error;

  if (!isUuid(params.id)) {
    return NextResponse.json({ error: 'Invalid product id' }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const parsed = parseInventoryBody(body, 'update');
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const capabilities = await getInventoryCapabilities(supabase);
  const row = withInventoryCaps(parsed.value, capabilities, false);

  const { data, error: updateError } = await supabase
    .from('products')
    .update(row)
    .eq('id', params.id)
    .select('*')
    .single();

  if (updateError) {
    if (updateError.code === 'PGRST116') {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
    return NextResponse.json({ error: updateError.message }, { status: 400 });
  }

  return NextResponse.json({ item: data });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { supabase, error } = await getAdminContext();
  if (error) return error;

  if (!isUuid(params.id)) {
    return NextResponse.json({ error: 'Invalid product id' }, { status: 400 });
  }

  const { data, error: deleteError } = await supabase
    .from('products')
    .delete()
    .eq('id', params.id)
    .select('id');

  if (deleteError) {
    return NextResponse.json({ error: deleteError.message }, { status: 400 });
  }

  if (!data || data.length === 0) {
    return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}