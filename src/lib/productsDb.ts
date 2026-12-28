import { products as localProducts, categories as localCategories } from '@/data/products';
import { supabaseBrowser } from './supabaseClient';
import { Product, Category } from '@/types';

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

  return data.map((row) => ({
    id: row.id,
    name: row.title,
    slug: row.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    description: row.description || '',
    price: row.price,
    inrPrice: row.price,
    category: row.category || 'Uncategorized',
    subcategory: row.category || 'Uncategorized',
    tags: row.tags || [],
    occasions: (row as { occasions?: string[] | null }).occasions ?? [],
    images: row.image_url ? [row.image_url] : [],
    personalizable: false,
    availability: 'in_stock',
    featured: false,
    bestseller: false,
    newArrival: false,
    corporateFavorite: false,
  }));
}

export async function getCategories(): Promise<Category[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return localCategories;
  }

  const supabase = supabaseBrowser();
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('name', { ascending: true });

  if (error || !data || data.length === 0) {
    return localCategories;
  }

  return data.map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description || '',
    image: row.image || '',
    productCount: row.product_count || 0,
  }));
}

export async function getOccasions(): Promise<Category[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return [
      { id: '1', name: 'Birthday', slug: 'birthday', description: '', image: '', productCount: 0 },
      { id: '2', name: 'Anniversary', slug: 'anniversary', description: '', image: '', productCount: 0 },
      { id: '3', name: 'Festival', slug: 'festival', description: '', image: '', productCount: 0 },
      { id: '4', name: 'Corporate', slug: 'corporate', description: '', image: '', productCount: 0 },
      { id: '5', name: 'Wedding', slug: 'wedding', description: '', image: '', productCount: 0 },
      { id: '6', name: 'Thank You', slug: 'thank-you', description: '', image: '', productCount: 0 },
    ];
  }

  const supabase = supabaseBrowser();
  const { data, error } = await supabase
    .from('products')
    .select('occasions')
    .not('occasions', 'is', null);

  if (error || !data || data.length === 0) {
    return [
      { id: '1', name: 'Birthday', slug: 'birthday', description: '', image: '', productCount: 0 },
      { id: '2', name: 'Anniversary', slug: 'anniversary', description: '', image: '', productCount: 0 },
      { id: '3', name: 'Festival', slug: 'festival', description: '', image: '', productCount: 0 },
      { id: '4', name: 'Corporate', slug: 'corporate', description: '', image: '', productCount: 0 },
      { id: '5', name: 'Wedding', slug: 'wedding', description: '', image: '', productCount: 0 },
      { id: '6', name: 'Thank You', slug: 'thank-you', description: '', image: '', productCount: 0 },
    ];
  }

  const occasionSet = new Set<string>();
  data.forEach((row) => {
    if (Array.isArray(row.occasions)) {
      row.occasions.forEach((occ: string) => occasionSet.add(occ));
    }
  });

  return Array.from(occasionSet).map((name, index) => ({
    id: String(index + 1),
    name,
    slug: name.toLowerCase().replace(/ and /g, '-').replace(/ /g, '-'),
    description: '',
    image: '',
    productCount: 0,
  }));
}
