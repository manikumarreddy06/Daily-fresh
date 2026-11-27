// ============================================================
// FreshCart — App Store (apartment selection, profile, orders)
// ============================================================
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { CustomerProfile, CustomerOrder, Reservation } from '../types';
import { generateId } from '../utils/format';

interface AppState {
  selectedApartmentId: string | null;
  profile: CustomerProfile | null;
  orders: CustomerOrder[];
  reservations: Reservation[];
  hasOnboarded: boolean;

  selectApartment: (id: string) => void;
  setProfile: (p: Partial<CustomerProfile>) => void;
  addOrder: (order: Omit<CustomerOrder, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => CustomerOrder;
  setOrders: (orders: CustomerOrder[]) => void;
  addReservation: (r: Omit<Reservation, 'id' | 'createdAt' | 'updatedAt'>) => Reservation;
  cancelReservation: (id: string) => void;
  completeOnboarding: () => void;
  logout: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      selectedApartmentId: null,
      profile: null,
      orders: [],
      reservations: [],
      hasOnboarded: false,

      selectApartment: (id) => set({ selectedApartmentId: id }),

      setProfile: (partial) => {
        const existing = get().profile;
        const now = new Date().toISOString();
        if (existing) {
          set({ profile: { ...existing, ...partial } });
        } else {
          set({
            profile: {
              id: generateId(),
              name: '',
              phoneNumber: '',
              defaultAddress: '',
              defaultLandmark: '',
              apartmentId: get().selectedApartmentId ?? '',
              ...partial,
            },
          });
        }
      },

      addOrder: (orderData) => {
        const now = new Date().toISOString();
        const order: CustomerOrder = {
          ...orderData,
          id: orderData.id || generateId(),
          createdAt: now,
          updatedAt: now,
        };
        set({ orders: [order, ...get().orders] });
        return order;
      },

      setOrders: (orders) => set({ orders }),

      addReservation: (rData) => {
        const now = new Date().toISOString();
        const reservation: Reservation = {
          ...rData,
          id: generateId(),
          createdAt: now,
          updatedAt: now,
        };
        set({ reservations: [reservation, ...get().reservations] });
        return reservation;
      },

      cancelReservation: (id) => {
        set({
          reservations: get().reservations.map((r) =>
            r.id === id
              ? { ...r, status: 'cancelled', updatedAt: new Date().toISOString() }
              : r,
          ),
        });
      },

      completeOnboarding: () => set({ hasOnboarded: true }),
      logout: () => set({ hasOnboarded: false, profile: null }),
    }),
    {
      name: 'freshcart-app',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
