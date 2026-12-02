// ============================================================
// FreshCart — Catalogue Store (Zustand + AsyncStorage)
// ============================================================
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Product, Category, Apartment, DeliverySlot, AppConfig } from '../types';
import { catalogueService } from '../services/catalogueService';
import { supabase } from '../services/supabase';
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

  fetchAll: (force?: boolean, silent?: boolean) => Promise<void>;
  refresh: () => Promise<void>;
}

const STALE_AFTER_MS = 15 * 1000; // 15 seconds for near real-time price sync
let realtimeStarted = false;
let isFetchingNow = false;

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

      fetchAll: async (force = false, silent = true) => {
        if (!realtimeStarted) {
          realtimeStarted = true;
          supabase
            .channel('catalogue-realtime')
            .on(
              'postgres_changes',
              { event: '*', schema: 'public', table: 'products' },
              () => {
                get().fetchAll(true, true);
              },
            )
            .on(
              'postgres_changes',
              { event: '*', schema: 'public', table: 'categories' },
              () => {
                get().fetchAll(true, true);
              },
            )
            .subscribe();
        }

        const { lastFetchedAt } = get();
        if (isFetchingNow) return;
        // Skip if fresh (unless forced)
        if (
          !force &&
          lastFetchedAt &&
          Date.now() - new Date(lastFetchedAt).getTime() < STALE_AFTER_MS
        ) {
          return;
        }
        isFetchingNow = true;
        if (!silent) {
          set({ isLoading: true, error: null });
        }
        try {
          const baseUrl =
            get().appConfig?.catalogueBaseUrl?.trim() ||
            catalogueService.getBaseUrl();

          // Fetch products & categories directly from Supabase (with JSON fallback)
          const [products, categories] = await Promise.all([
            catalogueService.fetchProducts(baseUrl),
            catalogueService.fetchCategories(baseUrl),
          ]);

          set({
            products: products.filter((p) => p.isActive !== false),
            categories,
            isLoading: false,
            error: null,
            lastFetchedAt: new Date().toISOString(),
          });
        } catch (err: unknown) {
          const message =
            err instanceof Error ? err.message : 'Failed to load catalogue';
          set({ isLoading: false, error: message });
        } finally {
          isFetchingNow = false;
          set({ isLoading: false });
        }
      },

      refresh: async () => {
        isFetchingNow = false;
        set({ lastFetchedAt: null, error: null });
        await get().fetchAll(true, false);
      },
    }),
    {
      name: 'freshcart-catalogue',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        products: state.products,
        categories: state.categories,
        apartments: state.apartments,
        deliverySlots: state.deliverySlots,
        appConfig: state.appConfig,
        lastFetchedAt: state.lastFetchedAt,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.isLoading = false;
          state.error = null;
        }
      },
    },
  ),
);
