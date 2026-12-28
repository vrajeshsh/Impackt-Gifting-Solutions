'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useProducts } from '@/hooks/useShopData';
import ProductCard from '@/components/products/ProductCard';
import { Timer } from 'lucide-react';
import { ParallaxLayer, RevealBlock, StaggerRevealGrid } from '@/components/ui/MotionPrimitives';

export default function FlashSale() {
  const [timeLeft, setTimeLeft] = useState({ hours: 5, minutes: 22, seconds: 18 });
  const { products, loading } = useProducts();

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        let { hours, minutes, seconds } = prev;
        if (seconds > 0) seconds--;
        else {
          seconds = 59;
          if (minutes > 0) minutes--;
          else {
            minutes = 59;
            if (hours > 0) hours--;
          }
        }
        return { hours, minutes, seconds };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const flashProducts = products
    .filter((p) => p.discount && p.discount >= 20)
    .slice(0, 6);

  const pad = (n: number) => n.toString().padStart(2, '0');

  if (!loading && flashProducts.length === 0) return null;

  return (
    <section className="relative section-padding bg-charcoal text-ivory overflow-hidden">
      <ParallaxLayer speed={-45} className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-accent/15 blur-3xl">
        <div className="w-full h-full" />
      </ParallaxLayer>
      <ParallaxLayer speed={55} className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-deep-emerald/35 blur-3xl">
        <div className="w-full h-full" />
      </ParallaxLayer>

      <div className="relative max-w-7xl mx-auto px-6">
        <RevealBlock className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div>
            <p className="text-warm-gold text-sm font-medium uppercase tracking-[0.3em] mb-4">
              Limited Time
            </p>
            <h2 className="font-display text-4xl md:text-5xl lg:text-6xl text-ivory mb-4">
              Flash Sale
            </h2>
            <p className="text-ivory/70 text-lg font-light max-w-xl">
              Grab exclusive deals before they are gone. While stocks last.
            </p>
          </div>
          <div className="flex items-center gap-3 mt-6 md:mt-0 glass-dark rounded-2xl px-4 py-3">
            <Timer className="w-5 h-5 text-warm-gold" />
            <div className="flex items-center gap-2">
              <span className="bg-ivory/10 border border-white/10 px-3 py-1.5 rounded-lg text-xl font-display">{pad(timeLeft.hours)}</span>
              <span className="text-2xl text-ivory/70">:</span>
              <span className="bg-ivory/10 border border-white/10 px-3 py-1.5 rounded-lg text-xl font-display">{pad(timeLeft.minutes)}</span>
              <span className="text-2xl text-ivory/70">:</span>
              <span className="bg-ivory/10 border border-white/10 px-3 py-1.5 rounded-lg text-xl font-display">{pad(timeLeft.seconds)}</span>
            </div>
          </div>
        </RevealBlock>

        <StaggerRevealGrid
          itemCount={flashProducts.length}
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-6"
        >
          {flashProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </StaggerRevealGrid>

        <div className="mt-12 text-center">
          <Link href="/shop" className="btn-secondary rounded-lg border-ivory text-ivory hover:bg-ivory hover:text-charcoal">
            View All Deals
          </Link>
        </div>
      </div>
    </section>
  );
}
