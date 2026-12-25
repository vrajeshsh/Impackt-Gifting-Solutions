import { createBrowserClient } from '@supabase/ssr';
import { createServerClient } from '@supabase/ssr';

export const supabaseBrowser = () =>
  createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

export const supabaseServer = () =>
  createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get() { return undefined; },
        set() {},
        remove() {},
      },
    }
  );

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          email: string;
          phone_number: string | null;
          role: 'customer' | 'admin';
          created_at: string;
        };
        Insert: {
          id?: string;
          full_name?: string | null;
          email: string;
          phone_number?: string | null;
          role?: 'customer' | 'admin';
          created_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          email?: string;
          phone_number?: string | null;
          role?: 'customer' | 'admin';
          created_at?: string;
        };
      };
      products: {
        Row: {
          id: string;
          name: string;
          slug: string | null;
          sku: string | null;
          description: string | null;
          price: number;
          inr_price: number | null;
          original_price: number | null;
          discount: number | null;
          category: string | null;
          category_slug: string | null;
          subcategory: string | null;
          tags: string[] | null;
          occasions: string[] | null;
          images: string[] | null;
          hover_image: string | null;
          personalizable: boolean;
          material: string | null;
          dimensions: string | null;
          availability: string | null;
          featured: boolean;
          bestseller: boolean;
          new_arrival: boolean;
          corporate_favorite: boolean;
          stock: number;
          active: boolean;
          discount_price: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug?: string | null;
          sku?: string | null;
          description?: string | null;
          price: number;
          inr_price?: number | null;
          original_price?: number | null;
          discount?: number | null;
          category?: string | null;
          category_slug?: string | null;
          subcategory?: string | null;
          tags?: string[] | null;
          occasions?: string[] | null;
          images?: string[] | null;
          hover_image?: string | null;
          personalizable?: boolean;
          material?: string | null;
          dimensions?: string | null;
          availability?: string | null;
          featured?: boolean;
          bestseller?: boolean;
          new_arrival?: boolean;
          corporate_favorite?: boolean;
          stock?: number;
          active?: boolean;
          discount_price?: number | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string | null;
          sku?: string | null;
          description?: string | null;
          price?: number;
          inr_price?: number | null;
          original_price?: number | null;
          discount?: number | null;
          category?: string | null;
          category_slug?: string | null;
          subcategory?: string | null;
          tags?: string[] | null;
          occasions?: string[] | null;
          images?: string[] | null;
          hover_image?: string | null;
          personalizable?: boolean;
          material?: string | null;
          dimensions?: string | null;
          availability?: string | null;
          featured?: boolean;
          bestseller?: boolean;
          new_arrival?: boolean;
          corporate_favorite?: boolean;
          stock?: number;
          active?: boolean;
          discount_price?: number | null;
          created_at?: string;
        };
      };
      categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          image: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          image?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          description?: string | null;
          image?: string | null;
          created_at?: string;
        };
      };
      wishlists: {
        Row: {
          id: string;
          user_id: string;
          product_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          product_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          product_id?: string;
          created_at?: string;
        };
      };
      orders: {
        Row: {
          id: string;
          user_id: string | null;
          total_amount: number;
          status: string | null;
          shipping_address: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          total_amount: number;
          status?: string | null;
          shipping_address?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          total_amount?: number;
          status?: string | null;
          shipping_address?: string | null;
          created_at?: string;
        };
      };
    };
  };
};
