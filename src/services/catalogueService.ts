// ============================================================
// FreshCart — Remote Catalogue Service
// ============================================================
import { z } from 'zod';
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
    response = await fetch(cacheBusterUrl, { cache: 'no-store' });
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
    return fetchJson(withBase(baseUrl, 'products.json'), z.array(ProductSchema));
  },

  async fetchCategories(baseUrl = configuredBaseUrl): Promise<Category[]> {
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
