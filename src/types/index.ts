// ============================================================
// FreshCart — Core Type Definitions
// ============================================================

// ─── Enums ──────────────────────────────────────────────────

export type ProductUnit =
  | 'kg'
  | 'g'
  | 'litre'
  | 'ml'
  | 'piece'
  | 'dozen'
  | 'pack'
  | 'bunch';

export type CampaignStatus =
  | 'draft'
  | 'active'
  | 'target_reached'
  | 'procurement_pending'
  | 'confirmed'
  | 'failed'
  | 'cancelled'
  | 'completed';

export type ReservationStatus =
  | 'reserved'
  | 'cancelled'
  | 'confirmed'
  | 'fulfilled'
  | 'failed';

export type OrderStatus =
  | 'submitted'
  | 'accepted'
  | 'preparing'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export type PaymentStatus = 'unpaid' | 'pending' | 'paid' | 'refunded';

export type PurchaseType = 'regular' | 'group_buy';

// ─── Catalogue ──────────────────────────────────────────────

export interface Category {
  id: string;
  name: string;
  imageUrl: string;
  displayOrder: number;
  isActive: boolean;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  regularPricePaise: number;
  marketPricePaise?: number;
  unit: ProductUnit;
  minimumOrderQuantity: number;
  quantityStep: number;
  imageUrl: string;
  isActive?: boolean;
  isAvailable: boolean;
  isFeatured: boolean;
  displayOrder: number;
  updatedAt: string;
}

// ─── Apartment & Delivery ────────────────────────────────────

export interface Apartment {
  id: string;
  name: string;
  locality: string;
  city: string;
  isActive: boolean;
  deliveryFeePaise: number;
  minimumOrderPaise: number;
  deliverySlotIds: string[];
  createdAt: string;
}

export interface DeliverySlot {
  id: string;
  apartmentId: string;
  date: string;      // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string;   // HH:mm
  capacity: number;
  isActive: boolean;
}

// ─── Campaigns ───────────────────────────────────────────────

export interface Campaign {
  id: string;
  productId: string;
  apartmentId: string;
  regularPricePaise: number;
  groupPricePaise: number;
  targetQuantity: number;
  maximumQuantity: number;
  reservedQuantity: number;
  startsAt: string;
  reservationDeadline: string;
  deliverySlotId: string;
  status: CampaignStatus;
  updatedAt: string;
}

// ─── Reservations ────────────────────────────────────────────

export interface Reservation {
  id: string;
  campaignId: string;
  customerId: string;
  quantity: number;
  unitPricePaise: number;
  estimatedAmountPaise: number;
  status: ReservationStatus;
  createdAt: string;
  updatedAt: string;
}

// ─── Orders ──────────────────────────────────────────────────

export interface OrderItem {
  productId: string;
  productName: string;
  purchaseType: PurchaseType;
  quantity: number;
  unit: ProductUnit;
  unitPricePaise: number;
  subtotalPaise: number;
  campaignId?: string;
}

export interface CustomerOrder {
  id: string;
  customerId: string;
  apartmentId: string;
  customerName: string;
  phoneNumber: string;
  deliveryAddress: string;
  landmark: string;
  deliverySlotId: string;
  items: OrderItem[];
  subtotalPaise: number;
  deliveryFeePaise: number;
  totalPaise: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
  updatedAt: string;
}

// ─── App Config ──────────────────────────────────────────────

export interface AppConfig {
  version: string;
  catalogueBaseUrl: string;
  whatsappNumber: string;
  supportEmail: string;
  minimumAppVersion: string;
}

// ─── Cart ────────────────────────────────────────────────────

export interface CartItem {
  product: Product;
  quantity: number;
  purchaseType: PurchaseType;
  campaignId?: string;
  unitPricePaise: number;
}

// ─── Customer Profile (local only) ──────────────────────────

export interface CustomerProfile {
  id: string; // locally generated UUID
  name: string;
  email?: string;
  phoneNumber: string;
  defaultAddress: string;
  defaultLandmark: string;
  apartmentId: string;
}
