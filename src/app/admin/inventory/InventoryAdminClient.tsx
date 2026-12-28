'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpDown,
  Clock,
  Pencil,
  Package,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/components/ui/Toast';
import DeleteModal from '@/components/ui/DeleteModal';
import type { InventoryCapabilities, InventoryItem } from '@/lib/inventory';

type StockStatus = 'in' | 'low' | 'out' | 'inactive';

type ModalState =
  | { type: 'create' }
  | { type: 'edit'; item: InventoryItem }
  | { type: 'stock'; item: InventoryItem }
  | { type: 'bulk' }
  | { type: 'history'; item: InventoryItem }
  | null;

type SortKey = 'name' | 'stock' | 'category' | 'price' | 'updated_at';

type AuditEntry = {
  id: number;
  product_id: string;
  product_name: string | null;
  action: 'insert' | 'update' | 'delete';
  changed_by: string | null;
  changed_by_email: string | null;
  old_data: Record<string, unknown> | null;
  new_data: Record<string, unknown> | null;
  created_at: string;
};

type ProductFormState = {
  title: string;
  sku: string;
  category: string;
  description: string;
  price: string;
  base_price: string;
  discount_percent: string;
  stock: string;
  unit: string;
  low_stock_threshold: string;
  is_active: boolean;
  image_url: string;
};

const DEFAULT_CAPABILITIES: InventoryCapabilities = {
  lowStockThreshold: false,
  unit: false,
  updatedAt: false,
  audit: false,
};

const STATUS_LABELS: Record<StockStatus, string> = {
  in: 'In Stock',
  low: 'Low Stock',
  out: 'Out of Stock',
  inactive: 'Inactive',
};

const STATUS_STYLES: Record<StockStatus, string> = {
  in: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  low: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  out: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  inactive:
    'bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-300',
};

const STATUS_ROW_STYLES: Record<StockStatus, string> = {
  in: '',
  low: 'bg-amber-50/60 dark:bg-amber-950/20',
  out: 'bg-red-50/60 dark:bg-red-950/20',
  inactive: 'bg-stone-100/40 dark:bg-stone-900/40',
};

function getStatus(item: InventoryItem): StockStatus {
  if (!item.is_active) return 'inactive';
  const stock = Number(item.stock ?? 0);
  const threshold = Number(item.low_stock_threshold ?? 5);
  if (stock <= 0) return 'out';
  if (stock <= threshold) return 'low';
  return 'in';
}

function formatINR(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: Number.isInteger(value) ? 0 : 2,
  }).format(value);
}

function formatDate(value: string | null | undefined): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-IN').format(value);
}

function formFromItem(item: InventoryItem): ProductFormState {
  return {
    title: item.title,
    sku: item.sku || '',
    category: item.category || '',
    description: item.description || '',
    price: item.price === 0 ? '0' : String(item.price),
    base_price:
      item.base_price === null || item.base_price === undefined
        ? ''
        : String(item.base_price),
    discount_percent:
      item.discount_percent === null || item.discount_percent === undefined
        ? '0'
        : String(item.discount_percent),
    stock: String(item.stock ?? 0),
    unit: item.unit || 'pieces',
    low_stock_threshold:
      item.low_stock_threshold === null || item.low_stock_threshold === undefined
        ? '5'
        : String(item.low_stock_threshold),
    is_active: item.is_active,
    image_url: item.image_url || '',
  };
}

const EMPTY_FORM: ProductFormState = {
  title: '',
  sku: '',
  category: '',
  description: '',
  price: '',
  base_price: '',
  discount_percent: '',
  stock: '',
  unit: 'pieces',
  low_stock_threshold: '5',
  is_active: true,
  image_url: '',
};

const inputClass =
  'w-full rounded-lg border border-soft-beige/60 dark:border-stone-700 bg-white dark:bg-stone-950 px-3 py-2.5 text-sm text-charcoal dark:text-ivory placeholder:text-warm-gray/70 dark:placeholder:text-stone-500 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20';

const labelClass =
  'mb-1.5 block text-xs font-medium uppercase tracking-wide text-warm-gray dark:text-stone-400';

const primaryButtonClass =
  'inline-flex items-center justify-center gap-2 rounded-lg bg-charcoal px-5 py-2.5 text-sm font-medium text-ivory transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60 dark:bg-ivory dark:text-charcoal dark:hover:bg-warm-gold';

const secondaryButtonClass =
  'inline-flex items-center justify-center gap-2 rounded-lg border border-soft-beige/60 dark:border-stone-700 px-5 py-2.5 text-sm font-medium text-charcoal dark:text-ivory transition-colors hover:bg-cream dark:hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60';

function ActionButtons({
  item,
  onEdit,
  onStock,
  onHistory,
  onDelete,
}: {
  item: InventoryItem;
  onEdit: (item: InventoryItem) => void;
  onStock: (item: InventoryItem) => void;
  onHistory: (item: InventoryItem) => void;
  onDelete: (item: InventoryItem) => void;
}) {
  const buttonClass =
    'rounded-lg p-2 text-warm-gray dark:text-stone-400 transition-colors hover:bg-cream hover:text-accent dark:hover:bg-stone-800 dark:hover:text-ivory';

  return (
    <div className="flex items-center justify-end gap-1">
      <button
        type="button"
        onClick={() => onEdit(item)}
        className={buttonClass}
        title="Edit item"
        aria-label={`Edit ${item.title}`}
      >
        <Pencil className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={() => onStock(item)}
        className={buttonClass}
        title="Update stock"
        aria-label={`Update stock for ${item.title}`}
      >
        <ArrowUpDown className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={() => onHistory(item)}
        className={buttonClass}
        title="History"
        aria-label={`History for ${item.title}`}
      >
        <Clock className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={() => onDelete(item)}
        className={`${buttonClass} hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400`}
        title="Delete item"
        aria-label={`Delete ${item.title}`}
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}

function ProductModal({
  open,
  mode,
  item,
  capabilities,
  formKey,
  onClose,
  onSubmit,
}: {
  open: boolean;
  mode: 'create' | 'edit';
  item: InventoryItem | null;
  capabilities: InventoryCapabilities;
  formKey: string;
  onClose: () => void;
  onSubmit: (payload: Record<string, unknown>) => Promise<void>;
}) {
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setForm(item ? formFromItem(item) : EMPTY_FORM);
    setError(null);
    setSaving(false);
  }, [open, formKey, item]);

  if (!open) return null;

  const basePrice = Number(form.base_price);
  const discountPercent = Number(form.discount_percent);
  const stock = Number(form.stock);
  const threshold = Number(form.low_stock_threshold);
  const imageUrl = form.image_url.trim();

  const validPrice = form.base_price.trim() !== '' && Number.isFinite(basePrice) && basePrice >= 0;
  const validStock =
    form.stock.trim() !== '' &&
    Number.isFinite(stock) &&
    Number.isInteger(stock) &&
    stock >= 0;
  const validThreshold =
    form.low_stock_threshold.trim() !== '' &&
    Number.isFinite(threshold) &&
    Number.isInteger(threshold) &&
    threshold >= 0;
  const validImage = !imageUrl || /^https?:\/\/\S+$/i.test(imageUrl);

  const update = <K extends keyof ProductFormState>(
    key: K,
    value: ProductFormState[K]
  ) => setForm((previous) => ({ ...previous, [key]: value }));

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.title.trim()) {
      setError('Title is required.');
      return;
    }
    if (!validPrice) {
      setError('Enter a valid list price of 0 or more.');
      return;
    }
    if (!validStock) {
      setError('Stock must be a whole number of 0 or more.');
      return;
    }
    if (!validThreshold) {
      setError('Low-stock threshold must be a whole number of 0 or more.');
      return;
    }
    if (!validImage) {
      setError('Image URL must start with http:// or https://.');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const numericBasePrice = Math.round(basePrice * 100) / 100;
      const numericDiscountPercent =
        Number.isFinite(discountPercent) && discountPercent >= 0
          ? Math.min(100, discountPercent)
          : 0;
      const sellingPrice =
        Math.round(numericBasePrice * (1 - numericDiscountPercent / 100) * 100) /
        100;
      await onSubmit({
        title: form.title.trim(),
        sku: form.sku.trim() || null,
        category: form.category.trim() || 'Uncategorized',
        description: form.description.trim() || null,
        price: sellingPrice,
        base_price: numericBasePrice,
        discount_percent: numericDiscountPercent,
        discount_price: sellingPrice,
        stock,
        low_stock_threshold: threshold,
        unit: form.unit.trim() || 'pieces',
        is_active: form.is_active,
        image_url: imageUrl || null,
      });
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : 'Failed to save item'
      );
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="modal-panel relative bg-white dark:bg-stone-900 shadow-2xl w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl border border-soft-beige/40 dark:border-stone-800">
        <div className="p-6">
          <div className="flex items-start justify-between gap-4 mb-5">
            <div>
              <h2 className="text-xl font-display text-charcoal dark:text-ivory">
                {mode === 'create' ? 'Add Inventory Item' : 'Edit Inventory Item'}
              </h2>
              <p className="text-sm text-warm-gray dark:text-stone-400 mt-1">
                {mode === 'create'
                  ? 'Add a product to the inventory catalog.'
                  : 'Update the product details and stock position.'}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-lg p-2 text-warm-gray dark:text-stone-400 hover:bg-cream dark:hover:bg-stone-800 transition-colors disabled:opacity-50"
              aria-label="Close dialog"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {error && (
            <div className="mb-4 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-800 dark:text-red-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={labelClass} htmlFor="inventory-title">
                  Title *
                </label>
                <input
                  id="inventory-title"
                  className={inputClass}
                  value={form.title}
                  onChange={(event) => update('title', event.target.value)}
                  placeholder="Product title"
                  maxLength={200}
                  required
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="inventory-sku">
                  SKU
                </label>
                <input
                  id="inventory-sku"
                  className={inputClass}
                  value={form.sku}
                  onChange={(event) => update('sku', event.target.value)}
                  placeholder="e.g. DRK-STN-001"
                  maxLength={64}
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="inventory-category">
                  Category
                </label>
                <input
                  id="inventory-category"
                  className={inputClass}
                  value={form.category}
                  onChange={(event) => update('category', event.target.value)}
                  placeholder="e.g. Drinkware"
                  maxLength={100}
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="inventory-base-price">
                  List price (base price, ₹) *
                </label>
                <input
                  id="inventory-base-price"
                  className={inputClass}
                  type="number"
                  min={0}
                  step="0.01"
                  value={form.base_price}
                  onChange={(event) => update('base_price', event.target.value)}
                  placeholder="0"
                  required
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="inventory-discount">
                  Discount %
                </label>
                <input
                  id="inventory-discount"
                  className={inputClass}
                  type="number"
                  min={0}
                  max={100}
                  step="0.01"
                  value={form.discount_percent}
                  onChange={(event) =>
                    update('discount_percent', event.target.value)
                  }
                  placeholder="0"
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="inventory-selling-price">
                  Selling price (computed, ₹)
                </label>
                <input
                  id="inventory-selling-price"
                  className={`${inputClass} bg-cream/60 dark:bg-stone-800/60`}
                  type="text"
                  value={formatINR(
                    (Number(form.base_price) || 0) *
                      (1 - (Number(form.discount_percent) || 0) / 100)
                  )}
                  readOnly
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="inventory-stock">
                  Stock *
                </label>
                <input
                  id="inventory-stock"
                  className={inputClass}
                  type="number"
                  min={0}
                  step="1"
                  value={form.stock}
                  onChange={(event) => update('stock', event.target.value)}
                  placeholder="0"
                  required
                />
              </div>

              {capabilities.unit ? (
                <div>
                  <label className={labelClass} htmlFor="inventory-unit">
                    Unit
                  </label>
                  <input
                    id="inventory-unit"
                    className={inputClass}
                    value={form.unit}
                    onChange={(event) => update('unit', event.target.value)}
                    placeholder="pieces"
                    maxLength={50}
                  />
                </div>
              ) : null}

              {capabilities.lowStockThreshold ? (
                <div>
                  <label className={labelClass} htmlFor="inventory-threshold">
                    Low-stock threshold
                  </label>
                  <input
                    id="inventory-threshold"
                    className={inputClass}
                    type="number"
                    min={0}
                    step="1"
                    value={form.low_stock_threshold}
                    onChange={(event) =>
                      update('low_stock_threshold', event.target.value)
                    }
                  />
                </div>
              ) : null}
            </div>

            <div>
              <label className={labelClass} htmlFor="inventory-description">
                Description
              </label>
              <textarea
                id="inventory-description"
                className={`${inputClass} min-h-[100px] resize-y`}
                value={form.description}
                onChange={(event) => update('description', event.target.value)}
                placeholder="Short product description"
                maxLength={5000}
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="inventory-image">
                Image URL
              </label>
              <div className="flex gap-3">
                <input
                  id="inventory-image"
                  className={inputClass}
                  value={form.image_url}
                  onChange={(event) => update('image_url', event.target.value)}
                  placeholder="https://..."
                  maxLength={2048}
                />
                {imageUrl && validImage ? (
                  <div className="h-[42px] w-16 shrink-0 overflow-hidden rounded-lg border border-soft-beige/40 dark:border-stone-700 bg-cream dark:bg-stone-800">
                    <img
                      src={imageUrl}
                      alt="Preview"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : null}
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 rounded-lg border border-soft-beige/40 dark:border-stone-700 bg-cream/50 dark:bg-stone-800/50 px-4 py-3">
              <div>
                <p className="text-sm font-medium text-charcoal dark:text-ivory">
                  Active in catalog
                </p>
                <p className="text-xs text-warm-gray dark:text-stone-400 mt-0.5">
                  Inactive items stay in inventory but are hidden from the shop.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={form.is_active}
                aria-label="Active in catalog"
                onClick={() => update('is_active', !form.is_active)}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                  form.is_active
                    ? 'bg-deep-emerald'
                    : 'bg-stone-300 dark:bg-stone-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    form.is_active ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                disabled={saving}
                className={secondaryButtonClass}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className={primaryButtonClass}
              >
                {saving && (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-ivory border-t-transparent dark:border-charcoal" />
                )}
                {mode === 'create' ? 'Create Item' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function StockModal({
  open,
  item,
  formKey,
  onClose,
  onSubmit,
}: {
  open: boolean;
  item: InventoryItem | null;
  formKey: string;
  onClose: () => void;
  onSubmit: (stock: number) => Promise<void>;
}) {
  const [value, setValue] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !item) return;
    setValue(String(item.stock));
    setError(null);
    setSaving(false);
  }, [open, formKey, item]);

  if (!open || !item) return null;

  const current = Number(item.stock);
  const next = Number(value);
  const valid =
    value.trim() !== '' &&
    Number.isFinite(next) &&
    Number.isInteger(next) &&
    next >= 0;

  const status: StockStatus = getStatus({ ...item, stock: next });
  const changed = next !== current;

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!valid) {
      setError('Enter a whole stock value of 0 or more.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSubmit(next);
    } catch (submitError) {
      setError(
        submitError instanceof Error ? submitError.message : 'Failed to update stock'
      );
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="modal-panel relative bg-white dark:bg-stone-900 shadow-2xl w-full max-w-md max-h-[92vh] overflow-y-auto rounded-2xl border border-soft-beige/40 dark:border-stone-800">
        <div className="p-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h2 className="text-xl font-display text-charcoal dark:text-ivory">
                Update Stock
              </h2>
              <p className="text-sm text-warm-gray dark:text-stone-400 mt-1 truncate">
                {item.title}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-lg p-2 text-warm-gray dark:text-stone-400 hover:bg-cream dark:hover:bg-stone-800 transition-colors disabled:opacity-50"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="mb-4 flex items-center justify-between gap-3 rounded-lg bg-cream/60 dark:bg-stone-800/60 px-4 py-3">
            <div>
              <p className="text-xs uppercase tracking-wide text-warm-gray dark:text-stone-400">
                Current stock
              </p>
              <p className="text-lg font-medium text-charcoal dark:text-ivory">
                {current} {item.unit || 'pieces'}
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${STATUS_STYLES[status]}`}
            >
              {STATUS_LABELS[status]}
            </span>
          </div>

          {error && (
            <div className="mb-4 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-800 dark:text-red-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className={labelClass} htmlFor="new-stock">
                New stock quantity
              </label>
              <input
                id="new-stock"
                className={inputClass}
                type="number"
                min={0}
                step="1"
                value={value}
                onChange={(event) => setValue(event.target.value)}
                placeholder="0"
                autoFocus
              />
            </div>

            <p className="text-xs text-warm-gray dark:text-stone-400">
              {changed
                ? `This will change stock from ${current} to ${next}.`
                : 'Stock has not changed.'}
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                disabled={saving}
                className={secondaryButtonClass}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || !valid}
                className={primaryButtonClass}
              >
                {saving && (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-ivory border-t-transparent dark:border-charcoal" />
                )}
                Update Stock
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function BulkStockModal({
  open,
  items,
  onClose,
  onSubmit,
}: {
  open: boolean;
  items: InventoryItem[];
  onClose: () => void;
  onSubmit: (
    ids: string[],
    payload: { stock?: number; delta?: number }
  ) => Promise<void>;
}) {
  const [mode, setMode] = useState<'set' | 'delta'>('set');
  const [value, setValue] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setMode('set');
    setValue('');
    setError(null);
    setSaving(false);
  }, [open]);

  if (!open) return null;

  const numeric = Number(value);
  const valid =
    value.trim() !== '' &&
    Number.isFinite(numeric) &&
    (mode === 'set'
      ? Number.isInteger(numeric) && numeric >= 0
      : Number.isInteger(numeric));

  const previews = items.map((item) => {
    const current = Number(item.stock);
    const next = mode === 'set' ? numeric : current + numeric;
    const invalid =
      !Number.isFinite(next) ||
      !Number.isInteger(next) ||
      next < 0;
    return { item, current, next, invalid };
  });
  const hasInvalid = previews.some((preview) => preview.invalid);

  const handleSubmit = async () => {
    if (!valid || hasInvalid) {
      setError('Enter a valid whole number. Some items would go below zero.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSubmit(
        items.map((item) => item.id),
        mode === 'set' ? { stock: numeric } : { delta: numeric }
      );
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'Failed to update stock'
      );
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="modal-panel relative bg-white dark:bg-stone-900 shadow-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-2xl border border-soft-beige/40 dark:border-stone-800">
        <div className="p-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h2 className="text-xl font-display text-charcoal dark:text-ivory">
                Bulk Stock Update
              </h2>
              <p className="text-sm text-warm-gray dark:text-stone-400 mt-1">
                Update {items.length} selected item{items.length === 1 ? '' : 's'}.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-lg p-2 text-warm-gray dark:text-stone-400 hover:bg-cream dark:hover:bg-stone-800 transition-colors disabled:opacity-50"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {error && (
            <div className="mb-4 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-800 dark:text-red-200">
              {error}
            </div>
          )}

          <div className="mb-4 grid grid-cols-2 gap-2 rounded-lg bg-cream/60 dark:bg-stone-800/60 p-1">
            {(
              [
                { key: 'set', label: 'Set stock' },
                { key: 'delta', label: 'Add / subtract' },
              ] as const
            ).map((option) => (
              <button
                key={option.key}
                type="button"
                onClick={() => setMode(option.key)}
                className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  mode === option.key
                    ? 'bg-charcoal text-ivory dark:bg-ivory dark:text-charcoal'
                    : 'text-warm-gray dark:text-stone-400 hover:text-charcoal dark:hover:text-ivory'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          <div className="mb-4">
            <label className={labelClass} htmlFor="bulk-value">
              {mode === 'set' ? 'New stock quantity' : 'Quantity to add or subtract'}
            </label>
            <input
              id="bulk-value"
              className={inputClass}
              type="number"
              min={mode === 'set' ? 0 : undefined}
              step="1"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              placeholder={mode === 'set' ? '0' : '0'}
              autoFocus
            />
          </div>

          <div className="max-h-48 overflow-y-auto rounded-lg border border-soft-beige/40 dark:border-stone-700">
            {previews.map((preview) => (
              <div
                key={preview.item.id}
                className={`flex items-center justify-between gap-3 px-3 py-2 text-sm ${
                  preview.invalid
                    ? 'text-red-600 dark:text-red-400'
                    : 'text-charcoal dark:text-ivory'
                }`}
              >
                <span className="truncate">{preview.item.title}</span>
                <span className="shrink-0 text-warm-gray dark:text-stone-400">
                  {preview.current} → {preview.invalid ? '—' : preview.next}
                </span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className={secondaryButtonClass}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={saving || !valid || hasInvalid}
              className={primaryButtonClass}
            >
              {saving && (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-ivory border-t-transparent dark:border-charcoal" />
              )}
              Update {items.length} Item{items.length === 1 ? '' : 's'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const AUDIT_FIELDS: {
  key: string;
  label: string;
  money?: boolean;
  boolean?: boolean;
}[] = [
  { key: 'title', label: 'Name' },
  { key: 'price', label: 'Price', money: true },
  { key: 'base_price', label: 'Base price', money: true },
  { key: 'discount_percent', label: 'Discount %' },
  { key: 'discount_price', label: 'Discounted price', money: true },
  { key: 'stock', label: 'Stock' },
  { key: 'low_stock_threshold', label: 'Low-stock threshold' },
  { key: 'unit', label: 'Unit' },
  { key: 'is_active', label: 'Status', boolean: true },
  { key: 'image_url', label: 'Image' },
];

function formatAuditValue(
  key: string,
  value: unknown,
  money?: boolean,
  boolean?: boolean
): string {
  if (value === null || value === undefined) return '—';
  if (boolean) return value ? 'Active' : 'Inactive';
  if (typeof value === 'number') {
    if (money) return formatINR(value);
    return formatNumber(value);
  }
  if (typeof value === 'boolean') return value ? 'Active' : 'Inactive';
  return String(value);
}

function AuditDiff({ entry }: { entry: AuditEntry }) {
  const oldData = entry.old_data ?? {};
  const newData = entry.new_data ?? {};

  const changed = AUDIT_FIELDS.filter((field) => {
    if (entry.action === 'insert') {
      return newData[field.key] !== undefined && newData[field.key] !== null;
    }
    if (entry.action === 'delete') {
      return oldData[field.key] !== undefined && oldData[field.key] !== null;
    }
    return oldData[field.key] !== newData[field.key];
  });

  if (changed.length === 0) {
    return (
      <p className="text-sm text-warm-gray dark:text-stone-400">
        No field changes recorded.
      </p>
    );
  }

  return (
    <div className="space-y-1.5">
      {changed.map((field) => {
        const before =
          entry.action === 'delete'
            ? formatAuditValue(
                field.key,
                oldData[field.key],
                field.money,
                field.boolean
              )
            : null;
        const after =
          entry.action === 'insert'
            ? formatAuditValue(
                field.key,
                newData[field.key],
                field.money,
                field.boolean
              )
            : entry.action === 'delete'
              ? null
              : formatAuditValue(
                  field.key,
                  newData[field.key],
                  field.money,
                  field.boolean
                );

        return (
          <div
            key={field.key}
            className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-sm"
          >
            <span className="w-44 shrink-0 text-warm-gray dark:text-stone-400">
              {field.label}
            </span>
            <span className="text-stone-500 dark:text-stone-500 line-through">
              {before}
            </span>
            <span className="text-charcoal dark:text-ivory">{after}</span>
          </div>
        );
      })}
    </div>
  );
}

function HistoryModal({
  open,
  item,
  onClose,
}: {
  open: boolean;
  item: InventoryItem | null;
  onClose: () => void;
}) {
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [available, setAvailable] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !item) return;

    let active = true;
    setLoading(true);
    setError(null);
    setEntries([]);

    fetch(`/api/inventory/audit?product_id=${encodeURIComponent(item.id)}`, {
      cache: 'no-store',
    })
      .then(async (response) => {
        const payload = await response.json().catch(() => null);
        if (!response.ok) {
          throw new Error(payload?.error || 'Failed to load history');
        }
        if (!active) return;
        setEntries(payload?.items ?? []);
        setAvailable(Boolean(payload?.available));
      })
      .catch((fetchError) => {
        if (active) {
          setError(
            fetchError instanceof Error
              ? fetchError.message
              : 'Failed to load history'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [open, item?.id]);

  if (!open || !item) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="modal-panel relative bg-white dark:bg-stone-900 shadow-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl border border-soft-beige/40 dark:border-stone-800">
        <div className="p-6">
          <div className="flex items-start justify-between gap-4 mb-1">
            <div>
              <h2 className="text-xl font-display text-charcoal dark:text-ivory">
                Change History
              </h2>
              <p className="text-sm text-warm-gray dark:text-stone-400 mt-1 truncate">
                {item.title}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-2 text-warm-gray dark:text-stone-400 hover:bg-cream dark:hover:bg-stone-800 transition-colors"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {!available && (
            <div className="mt-4 rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30 px-4 py-3 text-sm text-amber-900 dark:text-amber-100">
              Audit history is not enabled yet. Run{' '}
              <span className="font-mono text-xs">supabase/inventory-migration.sql</span>{' '}
              in the Supabase SQL Editor to enable it.
            </div>
          )}

          {error && (
            <div className="mt-4 rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-800 dark:text-red-200">
              {error}
            </div>
          )}

          {loading ? (
            <div className="mt-4 space-y-3">
              <div className="h-16 animate-pulse rounded-lg bg-stone-100 dark:bg-stone-800" />
              <div className="h-16 animate-pulse rounded-lg bg-stone-100 dark:bg-stone-800" />
              <div className="h-16 animate-pulse rounded-lg bg-stone-100 dark:bg-stone-800" />
            </div>
          ) : entries.length === 0 ? (
            <div className="mt-4 rounded-lg border border-dashed border-soft-beige/60 dark:border-stone-700 px-4 py-8 text-center text-sm text-warm-gray dark:text-stone-400">
              No changes recorded yet.
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {entries.map((entry) => {
                const actionStyle =
                  entry.action === 'insert'
                    ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                    : entry.action === 'delete'
                      ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                      : 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';

                return (
                  <div
                    key={entry.id}
                    className="rounded-lg border border-soft-beige/40 dark:border-stone-700 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium uppercase tracking-wide ${actionStyle}`}
                      >
                        {entry.action}
                      </span>
                      <span className="text-xs text-warm-gray dark:text-stone-400">
                        {formatDate(entry.created_at)}
                      </span>
                    </div>
                    <p className="mb-3 text-xs text-warm-gray dark:text-stone-400">
                      {entry.changed_by_email ||
                        (entry.changed_by
                          ? `User ${entry.changed_by.slice(0, 8)}`
                          : 'System')}
                    </p>
                    <AuditDiff entry={entry} />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function InventoryAdminClient({
  user,
  profile,
}: {
  user: { id: string; email?: string | null };
  profile: { full_name?: string | null; role?: string | null } | null;
}) {
  const { showToast } = useToast();
  const { signOut } = useAuth();
  const router = useRouter();

  const [items, setItems] = useState<InventoryItem[]>([]);
  const [capabilities, setCapabilities] =
    useState<InventoryCapabilities>(DEFAULT_CAPABILITIES);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<
    'all' | StockStatus
  >('all');
  const [sortBy, setSortBy] = useState<SortKey>('updated_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [modal, setModal] = useState<ModalState>(null);
  const [deletingItem, setDeletingItem] = useState<InventoryItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadItems = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    setLoadError(null);

    try {
      const response = await fetch('/api/inventory', { cache: 'no-store' });
      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(payload?.error || 'Failed to load inventory');
      }
      setItems(payload.items ?? []);
      setCapabilities(payload.capabilities ?? DEFAULT_CAPABILITIES);
      setLastUpdated(new Date());
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : 'Failed to load inventory'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') loadItems(true);
    }, 60000);
    return () => clearInterval(interval);
  }, [loadItems]);

  useEffect(() => {
    const handleFocus = () => {
      if (document.visibilityState === 'visible') loadItems(true);
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [loadItems]);

  const categories = useMemo(
    () =>
      Array.from(
        new Set(
          items.map(
            (item) => (item.category || 'Uncategorized').trim() || 'Uncategorized'
          )
        )
      ).sort((a, b) => a.localeCompare(b)),
    [items]
  );

  const visibleItems = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = items.filter((item) => {
      if (
        categoryFilter !== 'all' &&
        (item.category || 'Uncategorized') !== categoryFilter
      ) {
        return false;
      }
      if (statusFilter !== 'all' && getStatus(item) !== statusFilter) {
        return false;
      }
      if (!query) return true;

      const idHint = item.id.slice(0, 8).toLowerCase();
      return (
        item.title.toLowerCase().includes(query) ||
        (item.sku || '').toLowerCase().includes(query) ||
        idHint.includes(query) ||
        (item.category || '').toLowerCase().includes(query)
      );
    });

    return filtered.sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case 'name':
          comparison = a.title.localeCompare(b.title);
          break;
        case 'stock':
          comparison = Number(a.stock) - Number(b.stock);
          break;
        case 'category':
          comparison = (a.category || '').localeCompare(b.category || '');
          break;
        case 'price':
          comparison = Number(a.price) - Number(b.price);
          break;
        case 'updated_at': {
          const aTime = new Date(a.updated_at || a.created_at).getTime();
          const bTime = new Date(b.updated_at || b.created_at).getTime();
          comparison = aTime - bTime;
          break;
        }
        default:
          comparison = 0;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [items, search, categoryFilter, statusFilter, sortBy, sortOrder]);

  const stats = useMemo(() => {
    const low = items.filter((item) => getStatus(item) === 'low').length;
    const out = items.filter((item) => getStatus(item) === 'out').length;
    const units = items.reduce(
      (sum, item) => sum + (Number(item.stock) || 0),
      0
    );
    const value = items.reduce(
      (sum, item) =>
        sum + (Number(item.price) || 0) * (Number(item.stock) || 0),
      0
    );
    return { total: items.length, low, out, units, value };
  }, [items]);

  const selectedItems = useMemo(
    () => items.filter((item) => selectedIds.has(item.id)),
    [items, selectedIds]
  );

  const allVisibleSelected =
    visibleItems.length > 0 &&
    visibleItems.every((item) => selectedIds.has(item.id));

  const toggleSelect = (id: string) => {
    setSelectedIds((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    setSelectedIds((previous) => {
      if (visibleItems.every((item) => previous.has(item.id))) {
        return new Set();
      }
      return new Set(visibleItems.map((item) => item.id));
    });
  };

  const clearFilters = () => {
    setSearch('');
    setCategoryFilter('all');
    setStatusFilter('all');
    setSortBy('updated_at');
    setSortOrder('desc');
  };

  const handleCreate = async (payload: Record<string, unknown>) => {
    const response = await fetch('/api/inventory', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      throw new Error(data?.error || 'Failed to create inventory item');
    }
    showToast('Inventory item created', 'success');
    setModal(null);
    await loadItems();
  };

  const handleUpdate = async (
    id: string,
    payload: Record<string, unknown>
  ) => {
    const response = await fetch(`/api/inventory/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      throw new Error(data?.error || 'Failed to update inventory item');
    }
    showToast('Inventory item updated', 'success');
    setModal(null);
    await loadItems();
  };

  const handleStock = async (id: string, stock: number) => {
    const response = await fetch(`/api/inventory/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stock }),
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      throw new Error(data?.error || 'Failed to update stock');
    }
    showToast('Stock updated', 'success');
    setModal(null);
    await loadItems();
  };

  const handleBulk = async (
    ids: string[],
    payload: { stock?: number; delta?: number }
  ) => {
    const response = await fetch('/api/inventory/bulk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids, ...payload }),
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      throw new Error(data?.error || 'Failed to update bulk stock');
    }
    showToast(
      `Updated ${ids.length} item${ids.length === 1 ? '' : 's'}`,
      'success'
    );
    setModal(null);
    setSelectedIds(new Set());
    await loadItems();
  };

  const confirmDelete = async () => {
    if (!deletingItem) return;
    setDeleting(true);
    try {
      const response = await fetch(`/api/inventory/${deletingItem.id}`, {
        method: 'DELETE',
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.error || 'Failed to delete inventory item');
      }
      showToast('Inventory item deleted', 'success');
      setDeletingItem(null);
      setSelectedIds((previous) => {
        const next = new Set(previous);
        next.delete(deletingItem.id);
        return next;
      });
      await loadItems();
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : 'Failed to delete inventory item',
        'error'
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    router.push('/');
  };

  const editingItem = modal?.type === 'edit' ? modal.item : null;
  const stockItem = modal?.type === 'stock' ? modal.item : null;
  const historyItem = modal?.type === 'history' ? modal.item : null;
  const bulkItems = selectedItems;

  const openEdit = (item: InventoryItem) => setModal({ type: 'edit', item });
  const openStock = (item: InventoryItem) => setModal({ type: 'stock', item });
  const openHistory = (item: InventoryItem) =>
    setModal({ type: 'history', item });

  const advancedDisabled =
    !capabilities.lowStockThreshold ||
    !capabilities.unit ||
    !capabilities.updatedAt ||
    !capabilities.audit;

  return (
    <div className="min-h-screen bg-ivory dark:bg-obsidian text-charcoal dark:text-ivory overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 md:py-10">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between mb-6">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm text-warm-gray dark:text-stone-400 hover:text-accent transition-colors mb-3"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to site
            </Link>
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm bg-charcoal text-ivory dark:bg-ivory dark:text-charcoal">
                <Package className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-display">
                  Inventory Management
                </h1>
                <p className="text-sm text-warm-gray dark:text-stone-400 mt-1">
                  {user.email || 'Admin'}
                  {profile?.full_name ? ` · ${profile.full_name}` : ''}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => loadItems()}
              disabled={refreshing}
              className={secondaryButtonClass}
            >
              <RefreshCw
                className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`}
              />
              {refreshing ? 'Refreshing...' : 'Refresh'}
            </button>
            <button
              type="button"
              onClick={() => setModal({ type: 'create' })}
              className={primaryButtonClass}
            >
              <Plus className="w-4 h-4" />
              Add Item
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className={secondaryButtonClass}
              title="Sign out"
            >
              Sign out
            </button>
          </div>
        </div>

        {advancedDisabled && (
          <div className="mb-6 flex gap-3 rounded-sm border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 p-4 text-amber-900 dark:text-amber-100">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold">
                Advanced inventory settings are not enabled yet.
              </p>
              <p className="mt-1">
                Run{' '}
                <span className="font-mono text-xs">
                  supabase/inventory-migration.sql
                </span>{' '}
                in the Supabase SQL Editor to enable per-item low-stock
                thresholds, units, and audit history. Basic CRUD and stock
                updates work now.
              </p>
            </div>
          </div>
        )}

        {loadError && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-sm border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-4 text-red-800 dark:text-red-200">
            <p className="text-sm">{loadError}</p>
            <button
              type="button"
              onClick={() => loadItems()}
              className={secondaryButtonClass}
            >
              Retry
            </button>
          </div>
        )}

        {lastUpdated && (
          <p className="mb-4 text-xs text-warm-gray dark:text-stone-500">
            Last updated {lastUpdated.toLocaleTimeString('en-IN')} · Auto-refreshes
            every 60 seconds
          </p>
        )}

        <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          <div className="rounded-sm border border-soft-beige/40 dark:border-stone-800 bg-white dark:bg-stone-900 p-4">
            <div className="flex items-center gap-2 text-warm-gray dark:text-stone-400">
              <Package className="w-4 h-4" />
              <span className="text-xs uppercase tracking-wide">Items</span>
            </div>
            <p className="mt-2 text-2xl font-medium">{formatNumber(stats.total)}</p>
          </div>
          <div className="rounded-sm border border-soft-beige/40 dark:border-stone-800 bg-white dark:bg-stone-900 p-4">
            <div className="flex items-center gap-2 text-warm-gray dark:text-stone-400">
              <ArrowUpDown className="w-4 h-4" />
              <span className="text-xs uppercase tracking-wide">Units</span>
            </div>
            <p className="mt-2 text-2xl font-medium">{formatNumber(stats.units)}</p>
          </div>
          <div className="rounded-sm border border-soft-beige/40 dark:border-stone-800 bg-white dark:bg-stone-900 p-4">
            <div className="flex items-center gap-2 text-warm-gray dark:text-stone-400">
              <Clock className="w-4 h-4" />
              <span className="text-xs uppercase tracking-wide">Low / Out</span>
            </div>
            <p className="mt-2 text-2xl font-medium">
              {formatNumber(stats.low)}
              <span className="text-sm font-normal text-warm-gray dark:text-stone-400">
                {' '}
                / {formatNumber(stats.out)}
              </span>
            </p>
          </div>
          <div className="rounded-sm border border-soft-beige/40 dark:border-stone-800 bg-white dark:bg-stone-900 p-4">
            <div className="flex items-center gap-2 text-warm-gray dark:text-stone-400">
              <Package className="w-4 h-4" />
              <span className="text-xs uppercase tracking-wide">Inventory value</span>
            </div>
            <p className="mt-2 text-2xl font-medium">{formatINR(stats.value)}</p>
          </div>
        </div>

        <div className="mb-4 rounded-sm border border-soft-beige/40 dark:border-stone-800 bg-white dark:bg-stone-900 p-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-6">
            <div className="xl:col-span-2">
              <label className={labelClass} htmlFor="inventory-search">
                Search
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-warm-gray dark:text-stone-500" />
                <input
                  id="inventory-search"
                  className={`${inputClass} pl-9`}
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Name, SKU, or ID"
                />
              </div>
            </div>

            <div>
              <label className={labelClass} htmlFor="inventory-category-filter">
                Category
              </label>
              <select
                id="inventory-category-filter"
                className={inputClass}
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
              >
                <option value="all">All categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass} htmlFor="inventory-status-filter">
                Status
              </label>
              <select
                id="inventory-status-filter"
                className={inputClass}
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value as 'all' | StockStatus)
                }
              >
                <option value="all">All statuses</option>
                <option value="in">In Stock</option>
                <option value="low">Low Stock</option>
                <option value="out">Out of Stock</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            <div>
              <label className={labelClass} htmlFor="inventory-sort">
                Sort by
              </label>
              <select
                id="inventory-sort"
                className={inputClass}
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value as SortKey)}
              >
                <option value="updated_at">Last updated</option>
                <option value="name">Name</option>
                <option value="stock">Stock</option>
                <option value="category">Category</option>
                <option value="price">Price</option>
              </select>
            </div>

            <div>
              <label className={labelClass} htmlFor="inventory-order">
                Order
              </label>
              <select
                id="inventory-order"
                className={inputClass}
                value={sortOrder}
                onChange={(event) =>
                  setSortOrder(event.target.value as 'asc' | 'desc')
                }
              >
                <option value="desc">Descending</option>
                <option value="asc">Ascending</option>
              </select>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-warm-gray dark:text-stone-500">
              Showing {visibleItems.length} of {items.length} item
              {items.length === 1 ? '' : 's'}
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-medium text-accent hover:underline"
            >
              Clear filters
            </button>
          </div>
        </div>

        {selectedIds.size > 0 && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-sm bg-charcoal px-4 py-3 text-ivory dark:bg-ivory dark:text-charcoal">
            <p className="text-sm">
              {selectedIds.size} item{selectedIds.size === 1 ? '' : 's'} selected
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setModal({ type: 'bulk' })}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  'bg-ivory text-charcoal hover:bg-warm-gold dark:bg-charcoal dark:text-ivory dark:hover:bg-stone-700'
                }`}
              >
                <ArrowUpDown className="w-4 h-4" />
                Update Stock
              </button>
              <button
                type="button"
                onClick={() => setSelectedIds(new Set())}
                className="text-sm font-medium underline underline-offset-2"
              >
                Clear selection
              </button>
            </div>
          </div>
        )}

        {loading && items.length === 0 ? (
          <div className="rounded-sm border border-soft-beige/40 dark:border-stone-800 bg-white dark:bg-stone-900 p-6">
            <div className="h-8 w-56 animate-pulse rounded bg-stone-100 dark:bg-stone-800" />
            <div className="mt-6 space-y-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="h-14 animate-pulse rounded bg-stone-50 dark:bg-stone-800/60"
                />
              ))}
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-sm border border-dashed border-soft-beige/60 dark:border-stone-700 bg-white dark:bg-stone-900 px-6 py-16 text-center">
            <Package className="mx-auto h-10 w-10 text-warm-gray dark:text-stone-500" />
            <h2 className="mt-4 text-lg font-medium text-charcoal dark:text-ivory">
              No inventory items available.
            </h2>
            <p className="mt-1 text-sm text-warm-gray dark:text-stone-400">
              Add your first product to start managing stock.
            </p>
            <button
              type="button"
              onClick={() => setModal({ type: 'create' })}
              className={`${primaryButtonClass} mt-5`}
            >
              <Plus className="w-4 h-4" />
              Add Item
            </button>
          </div>
        ) : visibleItems.length === 0 ? (
          <div className="rounded-sm border border-dashed border-soft-beige/60 dark:border-stone-700 bg-white dark:bg-stone-900 px-6 py-16 text-center">
            <Search className="mx-auto h-10 w-10 text-warm-gray dark:text-stone-500" />
            <h2 className="mt-4 text-lg font-medium text-charcoal dark:text-ivory">
              No inventory items match your filters.
            </h2>
            <p className="mt-1 text-sm text-warm-gray dark:text-stone-400">
              Try adjusting your search or filters.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className={`${secondaryButtonClass} mt-5`}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <>
            <div className="hidden w-full overflow-hidden rounded-sm border border-soft-beige/40 dark:border-stone-800 bg-white dark:bg-stone-900 md:block">
              <div className="w-full overflow-x-auto">
                <table className="min-w-[1100px] w-full text-sm">
                  <thead>
                    <tr className="border-b border-soft-beige/40 dark:border-stone-700 bg-cream/60 dark:bg-stone-800/60 text-left text-xs uppercase tracking-wide text-warm-gray dark:text-stone-400">
                      <th className="w-10 px-4 py-3">
                        <input
                          type="checkbox"
                          checked={allVisibleSelected}
                          onChange={toggleSelectAll}
                          aria-label="Select all visible items"
                          className="h-4 w-4 accent-[#A67B5B]"
                        />
                      </th>
                      <th className="px-4 py-3">Image</th>
                      <th className="px-4 py-3">Product</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Description</th>
                      <th className="px-4 py-3 text-right">Stock</th>
                      <th className="px-4 py-3 text-right">Price</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Updated</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleItems.map((item) => {
                      const status = getStatus(item);
                      const threshold = Math.max(
                        1,
                        Number(item.low_stock_threshold ?? 5)
                      );
                      const stockWidth = Math.min(
                        100,
                        Math.max(4, (Number(item.stock) / threshold) * 100)
                      );
                      const selected = selectedIds.has(item.id);

                      return (
                        <tr
                          key={item.id}
                          className={`border-b border-soft-beige/30 dark:border-stone-800 last:border-0 ${STATUS_ROW_STYLES[status]} ${
                            selected ? 'ring-2 ring-inset ring-accent/60' : ''
                          }`}
                        >
                          <td className="px-4 py-3">
                            <input
                              type="checkbox"
                              checked={selected}
                              onChange={() => toggleSelect(item.id)}
                              aria-label={`Select ${item.title}`}
                              className="h-4 w-4 accent-[#A67B5B]"
                            />
                          </td>
                          <td className="px-4 py-3">
                            <div className="h-12 w-16 overflow-hidden rounded border border-soft-beige/40 dark:border-stone-700 bg-cream dark:bg-stone-800">
                              {item.image_url ? (
                                <img
                                  src={item.image_url}
                                  alt={item.title}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-warm-gray dark:text-stone-500">
                                  <Package className="w-5 h-5" />
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="max-w-[280px] px-4 py-3">
                            <p className="font-medium text-charcoal dark:text-ivory truncate">
                              {item.title}
                            </p>
                            <p className="mt-0.5 text-xs text-warm-gray dark:text-stone-400">
                              {item.sku || 'No SKU'} · #{item.id.slice(0, 8)}
                            </p>
                          </td>
                          <td className="px-4 py-3 text-warm-gray dark:text-stone-300">
                            {item.category || 'Uncategorized'}
                          </td>
                          <td className="max-w-[220px] px-4 py-3 text-warm-gray dark:text-stone-400">
                            {item.description ? (
                              <span title={item.description}>
                                {item.description.length > 90
                                  ? `${item.description.slice(0, 90)}...`
                                  : item.description}
                              </span>
                            ) : (
                              <span className="text-stone-400 dark:text-stone-600">
                                —
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <span className="font-medium text-charcoal dark:text-ivory">
                              {formatNumber(Number(item.stock) || 0)}
                            </span>{' '}
                            <span className="text-xs text-warm-gray dark:text-stone-400">
                              {item.unit || 'pieces'}
                            </span>
                            <div className="mt-1 ml-auto h-1.5 w-20 overflow-hidden rounded-full bg-soft-beige/40 dark:bg-stone-700">
                              <div
                                className={`h-full ${
                                  status === 'out'
                                    ? 'bg-red-500'
                                    : status === 'low'
                                      ? 'bg-amber-500'
                                      : 'bg-green-500'
                                }`}
                                style={{ width: `${stockWidth}%` }}
                              />
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right text-charcoal dark:text-ivory">
                            {formatINR(Number(item.price) || 0)}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLES[status]}`}
                            >
                              {STATUS_LABELS[status]}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-xs text-warm-gray dark:text-stone-400">
                            {formatDate(item.updated_at || item.created_at)}
                          </td>
                          <td className="px-4 py-3">
                            <ActionButtons
                              item={item}
                              onEdit={openEdit}
                              onStock={openStock}
                              onHistory={openHistory}
                              onDelete={setDeletingItem}
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="space-y-3 md:hidden">
              {visibleItems.map((item) => {
                const status = getStatus(item);
                return (
                  <div
                    key={item.id}
                    className={`rounded-sm border border-soft-beige/40 dark:border-stone-800 bg-white dark:bg-stone-900 p-4 ${STATUS_ROW_STYLES[status]}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded border border-soft-beige/40 dark:border-stone-700 bg-cream dark:bg-stone-800">
                        {item.image_url ? (
                          <img
                            src={item.image_url}
                            alt={item.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-warm-gray dark:text-stone-500">
                            <Package className="w-5 h-5" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="truncate font-medium text-charcoal dark:text-ivory">
                            {item.title}
                          </p>
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[status]}`}
                          >
                            {STATUS_LABELS[status]}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-warm-gray dark:text-stone-400">
                          {item.sku || 'No SKU'} ·{' '}
                          {item.category || 'Uncategorized'}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                          <span className="font-medium text-charcoal dark:text-ivory">
                            {formatNumber(Number(item.stock) || 0)}{' '}
                            <span className="text-xs font-normal text-warm-gray dark:text-stone-400">
                              {item.unit || 'pieces'}
                            </span>
                          </span>
                          <span className="text-charcoal dark:text-ivory">
                            {formatINR(Number(item.price) || 0)}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-warm-gray dark:text-stone-400">
                          Updated {formatDate(item.updated_at || item.created_at)}
                        </p>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-3 border-t border-soft-beige/30 dark:border-stone-800 pt-3">
                      <label className="flex items-center gap-2 text-sm text-warm-gray dark:text-stone-400">
                        <input
                          type="checkbox"
                          checked={selectedIds.has(item.id)}
                          onChange={() => toggleSelect(item.id)}
                          aria-label={`Select ${item.title}`}
                          className="h-4 w-4 accent-[#A67B5B]"
                        />
                        Select
                      </label>
                      <ActionButtons
                        item={item}
                        onEdit={openEdit}
                        onStock={openStock}
                        onHistory={openHistory}
                        onDelete={setDeletingItem}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      <ProductModal
        open={modal?.type === 'create' || modal?.type === 'edit'}
        mode={editingItem ? 'edit' : 'create'}
        item={editingItem}
        capabilities={capabilities}
        formKey={
          editingItem ? `edit:${editingItem.id}` : 'create'
        }
        onClose={() => setModal(null)}
        onSubmit={
          editingItem
            ? async (payload) => handleUpdate(editingItem.id, payload)
            : handleCreate
        }
      />

      <StockModal
        open={modal?.type === 'stock'}
        item={stockItem}
        formKey={stockItem ? `stock:${stockItem.id}` : 'closed'}
        onClose={() => setModal(null)}
        onSubmit={async (stock) => {
          if (modal?.type !== 'stock') return;
          await handleStock(modal.item.id, stock);
        }}
      />

      <BulkStockModal
        open={modal?.type === 'bulk'}
        items={bulkItems}
        onClose={() => setModal(null)}
        onSubmit={async (ids, payload) => {
          await handleBulk(ids, payload);
        }}
      />

      <HistoryModal
        open={modal?.type === 'history'}
        item={historyItem}
        onClose={() => setModal(null)}
      />

      <DeleteModal
        isOpen={deletingItem !== null}
        onClose={() => {
          if (!deleting) setDeletingItem(null);
        }}
        onConfirm={confirmDelete}
        title="Delete inventory item"
        description="This permanently removes the item from inventory, along with any related wishlist entries. This cannot be undone."
        itemName={deletingItem?.title}
        loading={deleting}
      />
    </div>
  );
}