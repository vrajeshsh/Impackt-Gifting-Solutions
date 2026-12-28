'use client';

import Link from 'next/link';
import { useCategories } from '@/hooks/useShopData';
import { RevealBlock, StaggerRevealGrid } from '@/components/ui/MotionPrimitives';

export default function CategoryShowcase() {
  const { categories, loading } = useCategories();

  if (loading) {
    return (
      <section className="section-padding bg-ivory dark:bg-obsidian transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <p className="text-accent text-sm font-medium uppercase tracking-[0.3em] mb-4">
              Collections
            </p>
            <h2 className="font-display text-4xl md:text-5xl lg:text-6xl text-charcoal dark:text-ivory mb-6">
              Shop by Category
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-[3/4] bg-cream dark:bg-stone-800 rounded-2xl" />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section-padding bg-ivory dark:bg-obsidian transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6">
        <RevealBlock className="text-center mb-20">
          <p className="text-accent text-sm font-medium uppercase tracking-[0.3em] mb-4">
            Collections
          </p>
          <h2 className="font-display text-4xl md:text-5xl lg:text-6xl text-charcoal dark:text-ivory mb-6">
            Shop by Category
          </h2>
          <p className="text-warm-gray dark:text-stone-400 text-lg max-w-2xl mx-auto font-light">
            Explore our carefully curated collections of premium gifts
          </p>
        </RevealBlock>
        
        <StaggerRevealGrid
          itemCount={categories.length}
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6"
        >
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/shop?category=${category.slug}`}
              className="group spatial-card relative aspect-[3/4] rounded-2xl overflow-hidden bg-cream dark:bg-stone-800 border border-soft-beige/40 dark:border-stone-800/80 hover:-translate-y-1.5"
            >
              <img
                src={category.image}
                alt={category.name}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-charcoal/15 to-transparent opacity-80 group-hover:opacity-65 transition-opacity duration-500" />
              <div className="absolute inset-x-3 bottom-3 md:inset-x-4 md:bottom-4 p-4 rounded-xl glass-dark">
                <h3 className="font-display text-lg md:text-xl text-ivory mb-0.5">
                  {category.name}
                </h3>
                <p className="text-ivory/80 text-xs md:text-sm font-light">
                  {category.productCount} products
                </p>
              </div>
            </Link>
          ))}
        </StaggerRevealGrid>
      </div>
    </section>
  );
}
