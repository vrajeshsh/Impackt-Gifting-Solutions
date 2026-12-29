'use client';

import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useProducts, useCategories, useOccasions, PRICE_RANGES } from '@/hooks/useShopData';
import ProductGrid from '@/components/products/ProductGrid';
import ProductFilters from '@/components/products/ProductFilters';
import { SlidersHorizontal, X, Search } from 'lucide-react';
import { Product } from '@/types';

export default function ShopClient() {
  const searchParams = useSearchParams();
  const { products, loading } = useProducts();
  const { categories } = useCategories();
  const { occasions } = useOccasions();

  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(searchParams.get('category') || undefined);
  const [selectedOccasion, setSelectedOccasion] = useState<string | undefined>(searchParams.get('occasion') || undefined);
  const [selectedPriceRange, setSelectedPriceRange] = useState<string | undefined>(undefined);
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');

  useEffect(() => {
    const categoryParam = searchParams.get('category');
    if (categoryParam !== null) {
      const validCategory = categories.find((c) => c.slug === categoryParam);
      setSelectedCategory(validCategory ? categoryParam : undefined);
    } else {
      setSelectedCategory(undefined);
    }
  }, [searchParams, categories]);

  useEffect(() => {
    const occasionParam = searchParams.get('occasion');
    if (occasionParam !== null) {
      const validOccasion = occasions.find((o) => o.slug === occasionParam);
      setSelectedOccasion(validOccasion ? occasionParam : undefined);
    } else {
      setSelectedOccasion(undefined);
    }
  }, [searchParams, occasions]);

  const filtered = useMemo(() => {
    return products.filter((product) => {
      if (selectedCategory && product.category.toLowerCase().replace(/ and /g, '-').replace(/ /g, '-') !== selectedCategory) return false;
      if (selectedOccasion && !product.occasions.includes(selectedOccasion)) return false;
      if (selectedPriceRange) {
        const range = PRICE_RANGES.find((r) => r.id === selectedPriceRange);
        if (range && (product.inrPrice < range.min || product.inrPrice >= range.max)) return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const searchText = `${product.name} ${product.description} ${product.category} ${product.subcategory} ${product.sku || ''} ${product.tags.join(' ')} ${product.occasions.join(' ')}`.toLowerCase();
        if (!searchText.includes(q)) return false;
      }
      return true;
    });
  }, [selectedCategory, selectedOccasion, selectedPriceRange, searchQuery, products]);

  const hasFilters = selectedCategory || selectedOccasion || selectedPriceRange || searchQuery.trim();

  const clearAll = () => {
    setSelectedCategory(undefined);
    setSelectedOccasion(undefined);
    setSelectedPriceRange(undefined);
    setSearchQuery('');
  };

  return (
    <div className="min-h-screen bg-ivory dark:bg-obsidian transition-colors duration-300">
      <section className="relative bg-charcoal text-ivory py-20 md:py-28 px-6 overflow-hidden">
        <div className="pointer-events-none absolute -top-24 right-0 w-96 h-96 rounded-full bg-warm-gold/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-0 w-80 h-80 rounded-full bg-deep-emerald/40 blur-3xl" />
        <div className="relative max-w-7xl mx-auto">
          <p className="text-warm-gold text-sm font-medium uppercase tracking-[0.3em] mb-4">
            Our Collection
          </p>
          <h1 className="font-display text-5xl md:text-6xl lg:text-7xl text-ivory mb-4">
            Shop
          </h1>
          <p className="text-ivory/80 text-lg font-light max-w-xl">
            Discover our collection of premium gifts for every occasion
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="lg:hidden flex items-center gap-2 text-sm font-medium text-charcoal dark:text-ivory bg-white dark:bg-stone-900 border border-soft-beige/70 dark:border-stone-800 px-4 py-2 rounded-xl"
            >
              <SlidersHorizontal className="w-4 h-4" />
              {showFilters ? 'Hide' : 'Filters'}
            </button>
            <span className="text-stone-700 dark:text-stone-300 text-sm font-medium">
              {loading ? 'Loading...' : `${filtered.length} ${filtered.length === 1 ? 'product' : 'products'}`}
            </span>
          </div>

          <div className="flex items-center gap-4">
            {hasFilters && (
              <button
                onClick={clearAll}
                className="flex items-center gap-1 text-sm text-accent dark:text-warm-gold hover:text-charcoal dark:hover:text-ivory transition-colors font-medium"
              >
                <X className="w-4 h-4" />
                Clear all
              </button>
            )}
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="pl-10 pr-4 py-2.5 rounded-xl border border-soft-beige dark:border-stone-700 bg-white dark:bg-stone-900 focus:outline-none focus:border-deep-emerald dark:focus:border-warm-gold transition-colors text-sm text-charcoal dark:text-ivory placeholder:text-stone-400 w-64 shadow-sm"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-500 dark:text-stone-400" />
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-10 lg:gap-12">
          <aside className={`${showFilters ? 'block' : 'hidden'} lg:block w-full lg:w-64 flex-shrink-0`}>
            <div className="lg:sticky lg:top-28 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto max-h-[60vh] overflow-y-auto bg-white dark:bg-stone-900 border border-soft-beige/70 dark:border-stone-800 shadow-sm p-6 rounded-2xl">
              <ProductFilters
                selectedCategory={selectedCategory}
                selectedOccasion={selectedOccasion}
                selectedPriceRange={selectedPriceRange}
                onCategoryChange={setSelectedCategory}
                onOccasionChange={setSelectedOccasion}
                onPriceRangeChange={setSelectedPriceRange}
                categories={categories}
                occasions={occasions}
                priceRanges={PRICE_RANGES}
              />
            </div>
          </aside>

          <div className="flex-1">
            <ProductGrid products={filtered} loading={loading} />
          </div>
        </div>
      </div>
    </div>
  );
}
