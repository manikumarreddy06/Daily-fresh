// ============================================================
// FreshCart — Remote Catalogue Service
// ============================================================
import { z } from 'zod';
import { supabase } from './supabase';
import {
  ProductSchema,
  CategorySchema,
  ApartmentSchema,
  DeliverySlotSchema,
  AppConfigSchema,
} from '../types/schemas';
import type {
  Product,
  Category,
  Apartment,
  DeliverySlot,
  AppConfig,
} from '../types';

// GitHub raw repository base URL
export const DEFAULT_BASE_URL =
  process.env.EXPO_PUBLIC_CATALOGUE_BASE_URL ||
  'https://raw.githubusercontent.com/manikumarreddy06/freshcart-data/main/data';

let configuredBaseUrl = DEFAULT_BASE_URL;

export function setCatalogueBaseUrl(url: string) {
  configuredBaseUrl = url;
}

export function getCatalogueBaseUrl(): string {
  return configuredBaseUrl;
}

async function fetchJson<T>(url: string, schema: z.ZodType<T>): Promise<T> {
  const cacheBusterUrl = `${url}${url.includes('?') ? '&' : '?'}_t=${Date.now()}`;
  let response: Response;
  try {
    response = await fetch(cacheBusterUrl, {
      cache: 'no-store',
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Pragma: 'no-cache',
      },
    });
  } catch (netErr: unknown) {
    const msg = netErr instanceof Error ? netErr.message : 'Network request failed';
    throw new Error(`Network error fetching ${url}: ${msg}`);
  }

  if (!response.ok) {
    throw new Error(`Failed to fetch ${url} (HTTP ${response.status})`);
  }

  let json: unknown;
  try {
    json = await response.json();
  } catch (parseErr: unknown) {
    throw new Error(`Invalid JSON received from ${url}`);
  }

  const result = schema.safeParse(json);
  if (!result.success) {
    const issues = result.error.issues.map((i) => i.message).join(', ');
    throw new Error(`Schema validation failed for ${url}: ${issues}`);
  }

  return result.data;
}

function withBase(baseUrl: string, file: string): string {
  return `${baseUrl.replace(/\/$/, '')}/${file}`;
}

export const catalogueService = {
  setBaseUrl(url: string) {
    setCatalogueBaseUrl(url);
  },

  getBaseUrl(): string {
    return getCatalogueBaseUrl();
  },

  async fetchConfig(baseUrl = configuredBaseUrl): Promise<AppConfig> {
    return fetchJson(withBase(baseUrl, 'app-config.json'), AppConfigSchema);
  },

  async fetchProducts(baseUrl = configuredBaseUrl): Promise<Product[]> {
    // 1. Try Supabase first for real-time prices & active/stock status
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true });

      if (!error && data && data.length > 0) {
        return data.map((row: any) => ({
          id: row.id,
          name: row.name,
          description: row.description || '',
          categoryId: row.category_id,
          regularPricePaise: Number(row.regular_price_paise),
          marketPricePaise: row.market_price_paise != null ? Number(row.market_price_paise) : undefined,
          unit: row.unit,
          minimumOrderQuantity: Number(row.minimum_order_quantity || 1),
          quantityStep: Number(row.quantity_step || 1),
          imageUrl: row.image_url,
          isActive: row.is_active !== false,
          isAvailable: row.is_available !== false,
          isFeatured: Boolean(row.is_featured),
          displayOrder: Number(row.display_order || 0),
          updatedAt: row.updated_at || new Date().toISOString(),
        }));
      }
    } catch {
      // Fallback to JSON if Supabase products table isn't seeded yet
    }

    return fetchJson(withBase(baseUrl, 'products.json'), z.array(ProductSchema));
  },

  async fetchCategories(baseUrl = configuredBaseUrl): Promise<Category[]> {
    // 1. Try Supabase first
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true });

      if (!error && data && data.length > 0) {
        return data.map((row: any) => ({
          id: row.id,
          name: row.name,
          imageUrl: row.image_url,
          displayOrder: Number(row.display_order || 0),
          isActive: row.is_active !== false,
        }));
      }
    } catch {
      // Fallback to JSON
    }

    return fetchJson(withBase(baseUrl, 'categories.json'), z.array(CategorySchema));
  },

  async fetchApartments(baseUrl = configuredBaseUrl): Promise<Apartment[]> {
    return fetchJson(withBase(baseUrl, 'apartments.json'), z.array(ApartmentSchema));
  },

  async fetchDeliverySlots(baseUrl = configuredBaseUrl): Promise<DeliverySlot[]> {
    return fetchJson(
      withBase(baseUrl, 'delivery-slots.json'),
      z.array(DeliverySlotSchema),
    );
  },
};
