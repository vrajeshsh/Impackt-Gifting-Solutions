import type { User } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import { supabaseServer } from './supabaseServer';

export type ServerSupabase = Awaited<ReturnType<typeof supabaseServer>>;

export type InventoryCapabilities = {
  lowStockThreshold: boolean;
  unit: boolean;
  updatedAt: boolean;
  audit: boolean;
};

export type InventoryItem = {
  id: string;
  title: string;
  description: string | null;
  price: number;
  category: string | null;
  tags: string[] | null;
  image_url: string | null;
  created_at: string;
  hover_image_url: string | null;
  is_active: boolean;
  sku: string | null;
  base_price: number | null;
  discount_percent: number | null;
  discount_price: number | null;
  stock: number;
  low_stock_threshold?: number | null;
  unit?: string | null;
  updated_at?: string | null;
};

export type InventoryResult =
  | { ok: true; value: Record<string, unknown> }
  | { ok: false; error: string };

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuid(value: unknown): value is string {
  return typeof value === 'string' && UUID_PATTERN.test(value);
}

function fail(error: string): InventoryResult {
  return { ok: false, error };
}

function optionalString(
  value: unknown,
  field: string,
  maxLength: number
): string | null {
  if (value === null || value === undefined) return null;
  if (typeof value !== 'string') throw new Error(`${field} must be text`);
  const trimmed = value.trim();
  if (trimmed.length > maxLength) {
    throw new Error(`${field} must be ${maxLength} characters or fewer`);
  }
  return trimmed || null;
}

function optionalNumber(
  value: unknown,
  field: string,
  min: number,
  max?: number
): number | null {
  if (value === null || value === undefined || value === '') return null;
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) throw new Error(`${field} must be a number`);
  if (numeric < min) {
    throw new Error(`${field} must be greater than or equal to ${min}`);
  }
  if (max !== undefined && numeric > max) {
    throw new Error(`${field} must be less than or equal to ${max}`);
  }
  return Math.round(numeric * 100) / 100;
}

function optionalInteger(
  value: unknown,
  field: string,
  min: number,
  max?: number
): number | null {
  const numeric = optionalNumber(value, field, min, max);
  if (numeric === null) return null;
  if (!Number.isInteger(numeric)) throw new Error(`${field} must be a whole number`);
  return numeric;
}

function optionalBoolean(value: unknown, field: string): boolean | null {
  if (value === null || value === undefined) return null;
  if (typeof value !== 'boolean') throw new Error(`${field} must be true or false`);
  return value;
}

export function parseInventoryBody(
  body: unknown,
  mode: 'create' | 'update'
): InventoryResult {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return fail('Request body must be a JSON object');
  }

  const input = body as Record<string, unknown>;
  const has = (key: string) => Object.prototype.hasOwnProperty.call(input, key);
  const out: Record<string, unknown> = {};

  try {
    if (has('title')) {
      const title = optionalString(input.title, 'title', 200);
      if (!title) return fail('title is required');
      out.title = title;
    } else if (mode === 'create') {
      return fail('title is required');
    }

    if (has('description')) {
      out.description = optionalString(input.description, 'description', 5000);
    } else if (mode === 'create') {
      out.description = null;
    }

    if (has('price')) {
      const price = optionalNumber(input.price, 'price', 0, 1e12);
      if (price !== null) out.price = price;
      else if (mode === 'create') out.price = 0;
    } else if (mode === 'create') {
      out.price = 0;
    }

    if (has('category')) {
      out.category = optionalString(input.category, 'category', 100) ?? 'Uncategorized';
    } else if (mode === 'create') {
      out.category = 'Uncategorized';
    }

    if (has('image_url')) {
      const imageUrl = optionalString(input.image_url, 'image_url', 2048);
      if (imageUrl && !/^https?:\/\/\S+$/i.test(imageUrl)) {
        return fail('image_url must be a valid http(s) URL');
      }
      out.image_url = imageUrl;
    } else if (mode === 'create') {
      out.image_url = null;
    }

    if (has('sku')) {
      const sku = optionalString(input.sku, 'sku', 64);
      if (sku && !/^[\w\-.:/]+$/.test(sku)) {
        return fail('sku may only contain letters, numbers, and - _ . : /');
      }
      out.sku = sku;
    } else if (mode === 'create') {
      out.sku = null;
    }

    if (has('stock')) {
      const stock = optionalInteger(input.stock, 'stock', 0, 1e9);
      if (stock === null) return fail('stock is required');
      out.stock = stock;
    } else if (mode === 'create') {
      out.stock = 0;
    }

    if (has('is_active')) {
      const isActive = optionalBoolean(input.is_active, 'is_active');
      if (isActive === null) return fail('is_active is required');
      out.is_active = isActive;
    } else if (mode === 'create') {
      out.is_active = true;
    }

    if (has('base_price')) {
      const basePrice = optionalNumber(input.base_price, 'base_price', 0, 1e12);
      if (basePrice !== null) out.base_price = basePrice;
      else if (mode === 'create') out.base_price = 0;
    } else if (mode === 'create') {
      if (out.base_price === undefined) out.base_price = (out.price as number) ?? 0;
    }

    if (has('discount_percent')) {
      const discountPercent = optionalNumber(
        input.discount_percent,
        'discount_percent',
        0,
        100
      );
      if (discountPercent !== null) out.discount_percent = discountPercent;
      else if (mode === 'create') out.discount_percent = 0;
    } else if (mode === 'create') {
      out.discount_percent = 0;
    }

    if (has('discount_price')) {
      const discountPrice = optionalNumber(
        input.discount_price,
        'discount_price',
        0,
        1e12
      );
      if (discountPrice !== null) out.discount_price = discountPrice;
      else if (mode === 'create') out.discount_price = out.price as number;
    } else if (mode === 'create') {
      out.discount_price = out.price as number;
    }

    if (has('low_stock_threshold')) {
      const raw = input.low_stock_threshold;
      if (raw === null || raw === undefined || raw === '') {
        if (mode === 'create') out.low_stock_threshold = 5;
      } else {
        const threshold = optionalInteger(
          raw,
          'low_stock_threshold',
          0,
          1e6
        );
        if (threshold === null) return fail('low_stock_threshold is required');
        out.low_stock_threshold = threshold;
      }
    } else if (mode === 'create') {
      out.low_stock_threshold = 5;
    }

    if (has('unit')) {
      const unit = optionalString(input.unit, 'unit', 50);
      if (!unit) {
        if (mode === 'create') out.unit = 'pieces';
      } else {
        out.unit = unit;
      }
    } else if (mode === 'create') {
      out.unit = 'pieces';
    }

    if (has('updated_at')) return fail('updated_at cannot be set directly');

    if (mode === 'update') {
      if (Object.keys(out).length === 0) return fail('No fields to update');
    }

    return { ok: true, value: out };
  } catch (error) {
    return fail(error instanceof Error ? error.message : 'Invalid request');
  }
}

export async function getInventoryCapabilities(
  supabase: ServerSupabase
): Promise<InventoryCapabilities> {
  const [threshold, unit, updatedAt, audit] = await Promise.all([
    supabase.from('products').select('low_stock_threshold').limit(1),
    supabase.from('products').select('unit').limit(1),
    supabase.from('products').select('updated_at').limit(1),
    supabase.from('inventory_audit').select('id').limit(1),
  ]);

  return {
    lowStockThreshold: !threshold.error,
    unit: !unit.error,
    updatedAt: !updatedAt.error,
    audit: !audit.error,
  };
}

export function withInventoryCaps(
  value: Record<string, unknown>,
  capabilities: InventoryCapabilities,
  isCreate: boolean
): Record<string, unknown> {
  const row: Record<string, unknown> = { ...value };

  if (!capabilities.lowStockThreshold) delete row.low_stock_threshold;
  if (!capabilities.unit) delete row.unit;

  if (
    isCreate &&
    (row.sku === null || row.sku === undefined || row.sku === '')
  ) {
    const stamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).slice(2, 8).toUpperCase();
    row.sku = `INV-${stamp}-${random}`;
  }

  return row;
}

export async function getAdminContext(): Promise<{
  supabase: ServerSupabase;
  user: User | null;
  error: NextResponse | null;
}> {
  const supabase = await supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      supabase,
      user: null,
      error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    };
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, role')
    .eq('id', user.id)
    .single();

  if (!profile || profile.role !== 'admin') {
    return {
      supabase,
      user,
      error: NextResponse.json({ error: 'Forbidden' }, { status: 403 }),
    };
  }

  return { supabase, user, error: null };
}