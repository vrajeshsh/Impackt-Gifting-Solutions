import { NextRequest, NextResponse } from 'next/server';
import { supabaseServer } from '@/lib/supabaseServer';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const supabase = await supabaseServer();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json(
      { error: 'Request body must be a JSON object' },
      { status: 400 }
    );
  }

  const { items, shipping_address } = body as {
    items?: unknown;
    shipping_address?: unknown;
  };

  if (!Array.isArray(items) || items.length === 0) {
    return NextResponse.json(
      { error: 'items must be a non-empty array' },
      { status: 400 }
    );
  }

  const normalized = [];
  for (const entry of items) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
      return NextResponse.json({ error: 'each item must be an object' }, { status: 400 });
    }
    const { product_id, quantity } = entry as {
      product_id?: unknown;
      quantity?: unknown;
    };
    if (typeof product_id !== 'string') {
      return NextResponse.json({ error: 'product_id must be a string' }, { status: 400 });
    }
    const qty = Number(quantity);
    if (!Number.isFinite(qty) || !Number.isInteger(qty) || qty <= 0) {
      return NextResponse.json(
        { error: 'quantity must be a positive integer' },
        { status: 400 }
      );
    }
    normalized.push({ product_id, quantity: qty });
  }

  const shippingAddress =
    typeof shipping_address === 'string' ? shipping_address.trim() || null : null;

  const { data, error } = await supabase.rpc('create_order', {
    p_user_id: user?.id ?? null,
    p_items: normalized,
    p_shipping_address: shippingAddress,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (!data || data.ok !== true) {
    return NextResponse.json(
      { error: data?.error || 'Order failed' },
      { status: 409 }
    );
  }

  return NextResponse.json(
    { order_id: data.order_id, total: data.total },
    { status: 201 }
  );
}