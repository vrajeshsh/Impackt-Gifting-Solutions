import { NextRequest, NextResponse } from 'next/server';
import { getAdminContext } from '@/lib/inventory';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const { supabase, error } = await getAdminContext();
  if (error) return error;

  const productId = request.nextUrl.searchParams.get('product_id');

  let query = supabase
    .from('inventory_audit')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);

  if (productId) {
    query = query.eq('product_id', productId);
  }

  const { data, error: auditError } = await query;

  if (auditError) {
    if (
      auditError.code === '42P01' ||
      /does not exist/i.test(auditError.message)
    ) {
      return NextResponse.json({ items: [], available: false });
    }
    return NextResponse.json({ error: auditError.message }, { status: 500 });
  }

  return NextResponse.json({ items: data ?? [], available: true });
}