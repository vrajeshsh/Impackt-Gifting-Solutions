import { NextRequest, NextResponse } from 'next/server';
import {
  getAdminContext,
  isUuid,
} from '@/lib/inventory';

export const dynamic = 'force-dynamic';

const MAX_BULK_ITEMS = 100;

export async function POST(request: NextRequest) {
  const { supabase, error } = await getAdminContext();
  if (error) return error;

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

  const { ids, stock, delta } = body as {
    ids?: unknown;
    stock?: unknown;
    delta?: unknown;
  };

  if (!Array.isArray(ids) || ids.length === 0 || ids.length > MAX_BULK_ITEMS) {
    return NextResponse.json(
      { error: `Send between 1 and ${MAX_BULK_ITEMS} product ids` },
      { status: 400 }
    );
  }

  if (ids.some((id) => !isUuid(id))) {
    return NextResponse.json({ error: 'Invalid product id in ids' }, { status: 400 });
  }

  if (new Set(ids).size !== ids.length) {
    return NextResponse.json({ error: 'Duplicate product ids are not allowed' }, { status: 400 });
  }

  if (stock === undefined && delta === undefined) {
    return NextResponse.json(
      { error: 'Provide either stock or delta' },
      { status: 400 }
    );
  }

  if (stock !== undefined && delta !== undefined) {
    return NextResponse.json(
      { error: 'Provide only one of stock or delta' },
      { status: 400 }
    );
  }

  const numericStock = stock === undefined ? undefined : Number(stock);
  const numericDelta = delta === undefined ? undefined : Number(delta);

  if (
    numericStock !== undefined &&
    (!Number.isFinite(numericStock) ||
      numericStock < 0 ||
      !Number.isInteger(numericStock))
  ) {
    return NextResponse.json(
      { error: 'stock must be a whole number greater than or equal to 0' },
      { status: 400 }
    );
  }

  if (
    numericDelta !== undefined &&
    (!Number.isFinite(numericDelta) || Number.isInteger(numericDelta) === false)
  ) {
    return NextResponse.json(
      { error: 'delta must be a whole number' },
      { status: 400 }
    );
  }

  const { data: current, error: fetchError } = await supabase
    .from('products')
    .select('id, stock')
    .in('id', ids as string[]);

  if (fetchError) {
    return NextResponse.json({ error: fetchError.message }, { status: 500 });
  }

  if (!current || current.length !== ids.length) {
    return NextResponse.json(
      { error: 'One or more products were not found' },
      { status: 404 }
    );
  }

  const updates = current.map((item) => {
    const nextStock =
      numericStock !== undefined
        ? numericStock
        : Math.max(0, Number(item.stock) + (numericDelta as number));

    if (nextStock < 0) {
      throw new Error('Stock cannot be negative');
    }

    return { id: item.id, stock: nextStock };
  });

  const updated = [];
  for (const update of updates) {
    const { data, error: updateError } = await supabase
      .from('products')
      .update({ stock: update.stock })
      .eq('id', update.id)
      .select('*')
      .single();

    if (updateError) {
      return NextResponse.json(
        { error: updateError.message, updatedCount: updated.length },
        { status: 400 }
      );
    }

    updated.push(data);
  }

  return NextResponse.json({ items: updated });
}