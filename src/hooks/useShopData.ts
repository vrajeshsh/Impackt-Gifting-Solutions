'use client';

import { useState, useEffect } from 'react';
import { Product, Category } from '@/types';
import { getProducts, getCategories, getOccasions } from '@/lib/productsDb';

const PRICE_RANGES = [
  { id: 'under-250', name: 'Under ₹250', min: 0, max: 250 },
  { id: '250-500', name: '₹250 - ₹500', min: 250, max: 500 },
  { id: '500-1000', name: '₹500 - ₹1,000', min: 500, max: 1000 },
  { id: '1000-2500', name: '₹1,000 - ₹2,500', min: 1000, max: 2500 },
  { id: '2500-plus', name: '₹2,500+', min: 2500, max: Infinity },
];

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getProducts().then((data) => {
      if (!cancelled) {
        setProducts(data);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return { products, loading };
}

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getCategories().then((data) => {
      if (!cancelled) {
        setCategories(data);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return { categories, loading };
}

export function useOccasions() {
  const [occasions, setOccasions] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getOccasions().then((data) => {
      if (!cancelled) {
        setOccasions(data);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return { occasions, loading };
}

export { PRICE_RANGES };
