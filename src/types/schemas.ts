// ============================================================
// FreshCart — Zod Validation Schemas
// ============================================================
import { z } from 'zod';

export const ProductUnitSchema = z.enum([
  'kg', 'g', 'litre', 'ml', 'piece', 'dozen', 'pack', 'bunch',
]);

export const CategorySchema = z.object({
  id: z.string(),
  name: z.string(),
  imageUrl: z.string().url(),
  displayOrder: z.number().int(),
  isActive: z.boolean(),
});

export const ProductSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  categoryId: z.string(),
  regularPricePaise: z.number().int().nonnegative(),
  marketPricePaise: z.number().int().nonnegative().optional(),
  unit: ProductUnitSchema,
  minimumOrderQuantity: z.number().int().positive(),
  quantityStep: z.number().int().positive(),
  imageUrl: z.string().url(),
  isActive: z.boolean().optional(),
  isAvailable: z.boolean(),
  isFeatured: z.boolean(),
  displayOrder: z.number().int(),
  updatedAt: z.string().datetime({ offset: true }),
});

export const ApartmentSchema = z.object({
  id: z.string(),
  name: z.string(),
  locality: z.string(),
  city: z.string(),
  isActive: z.boolean(),
  deliveryFeePaise: z.number().int().nonnegative(),
  minimumOrderPaise: z.number().int().nonnegative(),
  deliverySlotIds: z.array(z.string()),
  createdAt: z.string().datetime({ offset: true }),
});

export const DeliverySlotSchema = z.object({
  id: z.string(),
  apartmentId: z.string(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
  capacity: z.number().int().positive(),
  isActive: z.boolean(),
});

export const CampaignStatusSchema = z.enum([
  'draft', 'active', 'target_reached', 'procurement_pending',
  'confirmed', 'failed', 'cancelled', 'completed',
]);

export const CampaignSchema = z.object({
  id: z.string(),
  productId: z.string(),
  apartmentId: z.string(),
  regularPricePaise: z.number().int().nonnegative(),
  groupPricePaise: z.number().int().nonnegative(),
  targetQuantity: z.number().int().positive(),
  maximumQuantity: z.number().int().positive(),
  reservedQuantity: z.number().int().nonnegative(),
  startsAt: z.string().datetime({ offset: true }),
  reservationDeadline: z.string().datetime({ offset: true }),
  deliverySlotId: z.string(),
  status: CampaignStatusSchema,
  updatedAt: z.string().datetime({ offset: true }),
});

export const AppConfigSchema = z.object({
  version: z.string(),
  catalogueBaseUrl: z.string().url(),
  whatsappNumber: z.string(),
  supportEmail: z.string().email(),
  minimumAppVersion: z.string(),
});

export const CheckoutFormSchema = z.object({
  customerName: z.string().min(2, 'Name must be at least 2 characters'),
  phoneNumber: z
    .string()
    .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
  deliveryAddress: z.string().min(10, 'Please enter your full address'),
  landmark: z.string().optional(),
  deliverySlotId: z.string().min(1, 'Please select a delivery slot'),
});

export type CheckoutForm = z.infer<typeof CheckoutFormSchema>;
