import { products as localProducts, categories as localCategories } from '@/data/products';
import { supabaseBrowser } from './supabaseClient';
import { Product, Category } from '@/types';

// Authoritative, sharp, relevant local product photography mapped by normalized slug.
// Ensures live Supabase rows always render crisp, accurate, non-broken imagery.
export const PRODUCT_IMAGE_MAP: Record<string, string> = {
  'classic-stainless-steel-bottle': '/images/steel-bottle.jpg',
  'copper-water-bottle': '/images/copper-bottle.jpg',
  'insulated-coffee-tumbler': '/images/coffee-tumbler.jpg',
  'designer-ceramic-mug': '/images/ceramic-mug.jpg',
  'premium-backpack': '/images/backpack.jpg',
  'laptop-bag-executive': '/images/laptop-bag.jpg',
  'travel-duffle-bag': '/images/duffle-bag.webp',
  'sling-bag-urban': '/images/sling-bag.jpg',
  'pu-leather-hand-bag': '/images/hand-bag.jpg',
  'wireless-earbuds': '/images/earbuds.jpg',
  'power-bank-20000mah': '/images/power-bank.jpg',
  'smart-fitness-watch': '/images/smart-watch.jpg',
  'wireless-desk-charger-stand': '/images/wireless-charger.jpg',
  'executive-journal-pen-set': '/images/journal-pen-set.jpg',
  'metal-pen-set': '/images/metal-pen-set.webp',
  'pen-box-executive': '/images/journal-pen-set.jpg',
  'visiting-card-holder': '/images/card-holder.jpg',
  'metal-mobile-stand': '/images/wireless-charger.jpg',
  'custom-keychain': '/images/card-holder.jpg',
  'eco-friendly-desk-coaster-set': '/images/journal-pen-set.jpg',
  'eco-desk-coaster-set': '/images/journal-pen-set.jpg',
  'eco-pen-set': '/images/metal-pen-set.webp',
  'festive-gift-hamper': '/images/festive-hamper.jpg',
  'organic-cotton-corporate-polo': '/images/corporate-polo.jpg',
};

// Curated high-resolution local category imagery keyed by normalized slug.
export const CATEGORY_IMAGE_MAP: Record<string, string> = {
  drinkware: '/images/copper-bottle.jpg',
  bags: '/images/laptop-bag.jpg',
  'electronics-tech': '/images/earbuds.jpg',
  'electronics-and-tech': '/images/earbuds.jpg',
  'promotional-gifting': '/images/journal-pen-set.jpg',
  apparel: '/images/corporate-polo.jpg',
  'gift-sets': '/images/festive-hamper.jpg',
};

function toSlug(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function isTestRecord(row: {
  title?: string | null;
  category?: string | null;
  sku?: string | null;
  is_active?: boolean | null;
  price?: number | null;
}): boolean {
  if (row.is_active === false) return true;
  const title = (row.title || '').trim().toLowerCase();
  const category = (row.category || '').trim().toLowerCase();
  const sku = (row.sku || '').trim().toLowerCase();

  if (!title) return true;
  if (/^test\d*$/i.test(title) || /\b(test|demo|sample|dummy)\b/i.test(title)) return true;
  if (/^test\d*$/i.test(category) || /^test\d*$/i.test(sku)) return true;
  if (typeof row.price === 'number' && row.price <= 1) return true;
  return false;
}

function upgradeUnsplashUrl(url: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.hostname === 'images.unsplash.com') {
      parsed.searchParams.set('w', '1200');
      parsed.searchParams.set('h', '1200');
      parsed.searchParams.set('fit', 'crop');
      parsed.searchParams.set('auto', 'format');
      parsed.searchParams.set('q', '90');
      return parsed.toString();
    }
    return url;
  } catch {
    return url;
  }
}

export async function getProducts(): Promise<Product[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return localProducts;
  }

  const supabase = supabaseBrowser();
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });

  if (error || !data || data.length === 0) {
    return localProducts;
  }

  const cleanRows = data.filter((row) => !isTestRecord(row));
  if (cleanRows.length === 0) {
    return localProducts;
  }

  return cleanRows.map((row) => {
    const slug = toSlug(row.title);
    const localMatch = localProducts.find((p) => p.slug === slug);
    const mappedImage = PRODUCT_IMAGE_MAP[slug];
    const dbImage = row.image_url ? upgradeUnsplashUrl(row.image_url) : '';
    const primaryImage = mappedImage || dbImage || CATEGORY_IMAGE_MAP[toSlug(row.category || '')] || '/images/festive-hamper.jpg';
    const hoverImage = (row as { hover_image_url?: string | null }).hover_image_url;
    const basePrice = (row as { base_price?: number | null }).base_price;
    const discountPercent = (row as { discount_percent?: number | null }).discount_percent;
    const price = Math.round(Number(row.price));
    const originalPrice =
      typeof basePrice === 'number' && basePrice > price ? Math.round(basePrice) : localMatch?.originalPrice;
    const discount =
      typeof discountPercent === 'number' && discountPercent > 0
        ? Math.round(discountPercent)
        : originalPrice && originalPrice > price
          ? Math.round((1 - price / originalPrice) * 100)
          : localMatch?.discount;

    return {
      id: row.id,
      name: row.title,
      slug,
      description: row.description || localMatch?.description || `Premium ${row.category || 'corporate'} gift curated by Impackt Gifting Solutions.`,
      price,
      inrPrice: price,
      originalPrice,
      discount,
      category: row.category || localMatch?.category || 'Promotional Gifting',
      subcategory: localMatch?.subcategory || row.category || 'Curated Gifts',
      tags: Array.isArray(row.tags) && row.tags.length > 0 ? row.tags : localMatch?.tags || [],
      occasions: Array.isArray((row as { occasions?: string[] | null }).occasions)
        ? ((row as { occasions?: string[] | null }).occasions as string[])
        : localMatch?.occasions || ['corporate'],
      images: hoverImage ? [primaryImage, upgradeUnsplashUrl(hoverImage)] : [primaryImage],
      personalizable: localMatch?.personalizable ?? true,
      material: localMatch?.material,
      dimensions: localMatch?.dimensions,
      availability: 'in_stock',
      featured: localMatch?.featured ?? true,
      bestseller: localMatch?.bestseller ?? (typeof discount === 'number' && discount >= 20),
      newArrival: localMatch?.newArrival ?? true,
      corporateFavorite: localMatch?.corporateFavorite ?? true,
    };
  });
}

export async function getCategories(): Promise<Category[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return localCategories;
  }

  const supabase = supabaseBrowser();
  const [{ data, error }, products] = await Promise.all([
    supabase.from('categories').select('*').order('name', { ascending: true }),
    getProducts(),
  ]);

  if (error || !data || data.length === 0) {
    return localCategories;
  }

  const countBySlug = new Map<string, number>();
  for (const p of products) {
    const k = toSlug(p.category);
    countBySlug.set(k, (countBySlug.get(k) || 0) + 1);
  }

  return data
    .filter((row) => !/^test\d*$/i.test((row.name || '').trim()))
    .map((row) => {
      const slug = toSlug(row.slug || row.name);
      const localCat = localCategories.find((c) => toSlug(c.slug) === slug || toSlug(c.name) === toSlug(row.name));
      const rowImage = (row as { image?: string | null }).image;
      const image =
        (rowImage && rowImage.trim()) ||
        CATEGORY_IMAGE_MAP[slug] ||
        localCat?.image ||
        '/images/festive-hamper.jpg';

      return {
        id: row.id,
        name: row.name,
        slug: row.slug,
        description: row.description || localCat?.description || `Curated ${row.name.toLowerCase()} collection for corporate and personal gifting.`,
        image,
        productCount: countBySlug.get(slug) || (row as { product_count?: number | null }).product_count || localCat?.productCount || 0,
      };
    });
}

export async function getOccasions(): Promise<Category[]> {
  const defaults: Category[] = [
    { id: '1', name: 'Birthday', slug: 'birthday', description: '', image: '', productCount: 0 },
    { id: '2', name: 'Corporate', slug: 'corporate', description: '', image: '', productCount: 0 },
    { id: '3', name: 'Festival', slug: 'festival', description: '', image: '', productCount: 0 },
    { id: '4', name: 'Celebrations', slug: 'celebrations', description: '', image: '', productCount: 0 },
    { id: '5', name: 'Thank You', slug: 'thank-you', description: '', image: '', productCount: 0 },
  ];

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return defaults;
  }

  const supabase = supabaseBrowser();
  const { data, error } = await supabase
    .from('products')
    .select('occasions')
    .not('occasions', 'is', null);

  if (error || !data || data.length === 0) {
    return defaults;
  }

  const occasionSet = new Set<string>();
  data.forEach((row) => {
    if (Array.isArray(row.occasions)) {
      row.occasions.forEach((occ: string) => occasionSet.add(occ));
    }
  });

  if (occasionSet.size === 0) {
    return defaults;
  }

  return Array.from(occasionSet).map((name, index) => ({
    id: String(index + 1),
    name,
    slug: toSlug(name),
    description: '',
    image: '',
    productCount: 0,
  }));
}
