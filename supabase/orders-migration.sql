-- Orders / stock-decrement migration
-- Run via Supabase SQL Editor or Management API. Idempotent.

-- 1. Store ordered items on the order row.
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS items jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'pending';

CREATE INDEX IF NOT EXISTS idx_orders_user_id ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);

-- 2. Atomic order placement + stock decrement.
-- Locks each product row, verifies stock, creates the order, then decrements
-- stock in the same transaction. Returns { ok, order_id, total } or { ok:false, error }.
CREATE OR REPLACE FUNCTION public.create_order(
  p_user_id uuid,
  p_items jsonb,
  p_shipping_address text
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_item jsonb;
  v_product_id uuid;
  v_qty int;
  v_price numeric;
  v_stock int;
  v_title text;
  v_total numeric := 0;
  v_order_id uuid;
BEGIN
  IF jsonb_typeof(p_items) IS DISTINCT FROM 'array'
     OR jsonb_array_length(p_items) = 0 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'items array required');
  END IF;

  -- Validate and lock every product first (prevents races / partial updates).
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    v_product_id := (v_item->>'product_id')::uuid;
    v_qty := (v_item->>'quantity')::int;
    IF v_product_id IS NULL THEN
      RETURN jsonb_build_object('ok', false, 'error', 'product_id required');
    END IF;
    IF v_qty IS NULL OR v_qty <= 0 THEN
      RETURN jsonb_build_object('ok', false, 'error', 'quantity must be a positive integer');
    END IF;
    SELECT stock, price, title INTO v_stock, v_price, v_title
      FROM public.products WHERE id = v_product_id FOR UPDATE;
    IF NOT FOUND THEN
      RETURN jsonb_build_object('ok', false, 'error', 'product not found: ' || v_product_id);
    END IF;
    IF v_stock < v_qty THEN
      RETURN jsonb_build_object(
        'ok', false,
        'error', 'insufficient stock for ' || v_title || ' (available ' || v_stock || ')'
      );
    END IF;
    v_total := v_total + (COALESCE(v_price, 0) * v_qty);
  END LOOP;

  -- Create the order.
  INSERT INTO public.orders (user_id, total_amount, status, shipping_address, items)
  VALUES (p_user_id, v_total, 'pending', p_shipping_address, p_items)
  RETURNING id INTO v_order_id;

  -- Decrement stock (rows already locked above).
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    v_product_id := (v_item->>'product_id')::uuid;
    v_qty := (v_item->>'quantity')::int;
    UPDATE public.products
       SET stock = stock - v_qty
     WHERE id = v_product_id;
  END LOOP;

  RETURN jsonb_build_object('ok', true, 'order_id', v_order_id, 'total', v_total);
END;
$$;

GRANT EXECUTE ON FUNCTION public.create_order(uuid, jsonb, text) TO anon, authenticated;