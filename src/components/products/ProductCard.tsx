'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Product } from '@/types';
import { useCart } from '@/lib/cart-context';
import { useWishlist } from '@/lib/wishlist-context';
import { Heart, Plus } from 'lucide-react';
import { FALLBACK_IMAGE } from '@/lib/theme-context';
import { SpatialTiltCard } from '@/components/ui/MotionPrimitives';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const [imgError, setImgError] = useState(false);
  const [hoverImgError, setHoverImgError] = useState(false);

  const inWishlist = isInWishlist(product.id);

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (inWishlist) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  const primaryTag = product.discount
    ? { label: `${product.discount}% OFF`, variant: 'discount' }
    : product.bestseller
      ? { label: 'Best Seller', variant: 'bestseller' }
      : product.newArrival
        ? { label: 'New', variant: 'new' }
        : null;

  const hasHoverImage = product.images[1] && !hoverImgError && !imgError;
  const primarySrc = imgError ? FALLBACK_IMAGE : product.images[0];
  const hoverSrc = hoverImgError ? FALLBACK_IMAGE : (product.images[1] || FALLBACK_IMAGE);

  return (
    <SpatialTiltCard maxTilt={3.5}>
      <div className="group spatial-card bg-white/95 dark:bg-stone-900/90 backdrop-blur-sm border border-soft-beige/40 dark:border-stone-800/80 hover:border-accent/40 dark:hover:border-warm-gold/40 rounded-xl overflow-hidden h-full flex flex-col">
        <Link href={`/shop/${product.slug}`} className="block relative aspect-square overflow-hidden bg-cream dark:bg-stone-800 flex-shrink-0 rounded-t-xl">
          <img
            loading="lazy"
            src={primarySrc}
            alt={product.name}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-105"
          />
          
          {hasHoverImage && (
            <img
              loading="lazy"
              src={hoverSrc}
              alt={product.name}
              onError={() => setHoverImgError(true)}
              className="absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ease-out opacity-0 group-hover:opacity-100"
            />
          )}
          
          {/* Subtle glass gradient rim on hover */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          
          {/* Top-Left: Single primary pill only */}
          {primaryTag && (
            <div className="absolute top-3 left-3">
              <span className={`px-3 py-1 text-[11px] font-medium tracking-wide rounded-full backdrop-blur-md border shadow-sm ${
                primaryTag.variant === 'discount'
                  ? 'bg-accent/90 border-white/25 text-ivory'
                  : primaryTag.variant === 'bestseller'
                    ? 'bg-ivory/85 dark:bg-stone-900/80 border-white/40 dark:border-stone-700/60 text-charcoal dark:text-ivory'
                    : 'bg-charcoal/85 dark:bg-obsidian/85 border-white/15 text-ivory'
              }`}>
                {primaryTag.label}
              </span>
            </div>
          )}
          
          {/* Top-Right: Wishlist icon */}
          <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-all duration-300 ease-out translate-x-2 group-hover:translate-x-0">
            <button 
              onClick={handleWishlist}
              title={inWishlist ? 'Remove from wishlist' : 'Add to favorites'}
              className={`p-2 backdrop-blur-md border shadow-sm transition-colors duration-200 rounded-full ${
                inWishlist
                  ? 'bg-accent border-accent/40 text-ivory'
                  : 'bg-ivory/85 dark:bg-stone-900/80 border-white/40 dark:border-stone-700/60 hover:bg-ivory dark:hover:bg-stone-900 text-charcoal dark:text-ivory'
              }`}
              aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
            >
              <Heart className={`w-3.5 h-3.5 ${inWishlist ? 'fill-current' : ''}`} />
            </button>
          </div>
        </Link>
        
        <div className="pt-4 pb-4 px-4 flex-1 flex flex-col">
          <Link href={`/shop/${product.slug}`}>
            <h3 className="font-display text-sm md:text-base text-charcoal dark:text-ivory mb-0.5 group-hover:text-accent transition-colors duration-300 ease-out line-clamp-1">
              {product.name}
            </h3>
          </Link>
          <p className="text-warm-gray dark:text-stone-400 text-xs mb-2 font-light">{product.subcategory}</p>
          
          <div className="flex items-baseline gap-2 mb-3">
            <span className="font-medium text-charcoal dark:text-ivory text-sm">₹{product.inrPrice.toLocaleString('en-IN')}</span>
            {product.originalPrice && product.originalPrice > product.inrPrice && (
              <>
                <span className="text-warm-gray/70 dark:text-stone-500 line-through text-xs">₹{product.originalPrice.toLocaleString('en-IN')}</span>
                <span className="text-accent text-xs font-medium">{Math.round((1 - product.inrPrice / product.originalPrice) * 100)}% off</span>
              </>
            )}
          </div>
          
          {product.personalizable && (
            <p className="text-warm-gray dark:text-stone-500 text-xs mb-3 font-light">Personalizable</p>
          )}
          
          <div className="mt-auto">
            <button
              onClick={() => addToCart(product)}
              className="w-full border border-stone-800/80 dark:border-stone-700 text-stone-900 dark:text-stone-200 hover:bg-charcoal dark:hover:bg-ivory hover:text-ivory dark:hover:text-charcoal hover:border-charcoal dark:hover:border-ivory transition-colors duration-200 text-xs tracking-wider uppercase rounded-lg py-2.5 flex items-center justify-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    </SpatialTiltCard>
  );
}
