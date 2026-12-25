-- Inventory Management Schema Migration
-- Impackt Gifting Solutions
--
-- Run this once in: Supabase Dashboard -> SQL Editor -> New query -> paste -> Run.
-- The script is additive and idempotent, so it is safe to re-run.
--
-- What it does:
--   1. Adds per-item low-stock thresholds, units, and updated_at to public.products.
--   2. Creates public.inventory_audit and records insert/update/delete changes.
--   3. Ensures admin RLS policies exist for product writes and audit reads.
--
-- Existing inventory data is preserved. Basic CRUD works before this migration;
-- thresholds, units, and audit history activate once it is run.

-- 1. New columns on the existing products inventory table
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS low_stock_threshold integer NOT NULL DEFAULT 5,
  ADD COLUMN IF NOT EXISTS unit text NOT NULL DEFAULT 'pieces',
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

-- Backfill updated_at for existing rows (safe on re-run).
UPDATE public.products
  SET updated_at = created_at
  WHERE updated_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_products_low_stock_threshold
  ON public.products (low_stock_threshold);
CREATE INDEX IF NOT EXISTS idx_products_updated_at
  ON public.products (updated_at);

-- 2. Audit history table
CREATE TABLE IF NOT EXISTS public.inventory_audit (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  product_id uuid,
  product_name text,
  action text NOT NULL CHECK (action IN ('insert', 'update', 'delete')),
  changed_by uuid,
  changed_by_email text,
  old_data jsonb,
  new_data jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_inventory_audit_product_id
  ON public.inventory_audit (product_id);
CREATE INDEX IF NOT EXISTS idx_inventory_audit_created_at
  ON public.inventory_audit (created_at DESC);

ALTER TABLE public.inventory_audit ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can view inventory audit" ON public.inventory_audit;
CREATE POLICY "Admins can view inventory audit"
  ON public.inventory_audit
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

-- 3. Keep updated_at in sync on product updates.
CREATE OR REPLACE FUNCTION public.touch_products_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_products_updated_at ON public.products;
CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.touch_products_updated_at();

-- 4. Audit product changes. SECURITY DEFINER lets the trigger write the audit
-- table even though clients only have access through RLS-protected policies.
CREATE OR REPLACE FUNCTION public.audit_products_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text;
BEGIN
  SELECT email INTO v_email
  FROM public.profiles
  WHERE id = auth.uid();

  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.inventory_audit (product_id, product_name, action, changed_by, changed_by_email, old_data, new_data)
    VALUES (NEW.id, NEW.title, 'insert', auth.uid(), v_email, NULL, to_jsonb(NEW));
  ELSIF TG_OP = 'UPDATE' THEN
    INSERT INTO public.inventory_audit (product_id, product_name, action, changed_by, changed_by_email, old_data, new_data)
    VALUES (NEW.id, NEW.title, 'update', auth.uid(), v_email, to_jsonb(OLD), to_jsonb(NEW));
  ELSE
    INSERT INTO public.inventory_audit (product_id, product_name, action, changed_by, changed_by_email, old_data, new_data)
    VALUES (OLD.id, OLD.title, 'delete', auth.uid(), v_email, to_jsonb(OLD), NULL);
  END IF;

  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_products_audit ON public.products;
CREATE TRIGGER trg_products_audit
  AFTER INSERT OR UPDATE OR DELETE ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.audit_products_change();

-- 5. Ensure products RLS is enabled and admin policies exist.
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Products are viewable by everyone" ON public.products;
CREATE POLICY "Products are viewable by everyone"
  ON public.products
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admins can insert products" ON public.products;
CREATE POLICY "Admins can insert products"
  ON public.products
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

DROP POLICY IF EXISTS "Admins can update products" ON public.products;
CREATE POLICY "Admins can update products"
  ON public.products
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

DROP POLICY IF EXISTS "Admins can delete products" ON public.products;
CREATE POLICY "Admins can delete products"
  ON public.products
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  );

-- Done. Reload the inventory page (or hard-refresh the browser) to pick up
-- the new columns and audit history.