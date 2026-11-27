// ============================================================
// FreshCart — Catalogue Store (Zustand + AsyncStorage)
// ============================================================
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Product, Category, Apartment, DeliverySlot, AppConfig } from '../types';
import { catalogueService } from '../services/catalogueService';
import defaultProducts from '../../freshcart-data/data/products.json';
import defaultCategories from '../../freshcart-data/data/categories.json';
import defaultApartments from '../../freshcart-data/data/apartments.json';
import defaultDeliverySlots from '../../freshcart-data/data/delivery-slots.json';
import defaultAppConfig from '../../freshcart-data/data/app-config.json';

interface CatalogueState {
  products: Product[];
  categories: Category[];
  apartments: Apartment[];
  deliverySlots: DeliverySlot[];
  appConfig: AppConfig | null;
  isLoading: boolean;
  error: string | null;
  lastFetchedAt: string | null;

  fetchAll: () => Promise<void>;
  refresh: () => Promise<void>;
}

const STALE_AFTER_MS = 15 * 60 * 1000; // 15 minutes

export const useCatalogueStore = create<CatalogueState>()(
  persist(
    (set, get) => ({
      products: defaultProducts as Product[],
      categories: defaultCategories as Category[],
      apartments: defaultApartments as Apartment[],
      deliverySlots: defaultDeliverySlots as DeliverySlot[],
      appConfig: defaultAppConfig as AppConfig,
      isLoading: false,
      error: null,
      lastFetchedAt: null,

      fetchAll: async () => {
        const { lastFetchedAt, isLoading } = get();
        if (isLoading) return;
        // Skip if fresh
        if (
          lastFetchedAt &&
          Date.now() - new Date(lastFetchedAt).getTime() < STALE_AFTER_MS
        ) {
          return;
        }
        set({ isLoading: true, error: null });
        try {
          // 1. Fetch app-config.json first using default/configured base URL
          const appConfig = await catalogueService.fetchConfig();

          // 2. Read catalogueBaseUrl from the fetched configuration (fallback to configured base URL)
          const baseUrl =
            appConfig.catalogueBaseUrl?.trim() ||
            catalogueService.getBaseUrl();

          // 3. Fetch products, categories, apartments, and delivery slots using that base URL
          const [products, categories, apartments, deliverySlots] =
            await Promise.all([
              catalogueService.fetchProducts(baseUrl),
              catalogueService.fetchCategories(baseUrl),
              catalogueService.fetchApartments(baseUrl),
              catalogueService.fetchDeliverySlots(baseUrl),
            ]);

          // 4. Store fetched configuration & data in store
          set({
            appConfig,
            products,
            categories,
            apartments,
            deliverySlots,
            isLoading: false,
            error: null,
            lastFetchedAt: new Date().toISOString(),
          });
        } catch (err: unknown) {
          const message =
            err instanceof Error ? err.message : 'Failed to load catalogue';
          // Preserve existing cached catalogue in AsyncStorage, update loading and error
          set({ isLoading: false, error: message });
        }
      },

      refresh: async () => {
        set({ lastFetchedAt: null, error: null });
        await get().fetchAll();
      },
    }),
    {
      name: 'freshcart-catalogue',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
