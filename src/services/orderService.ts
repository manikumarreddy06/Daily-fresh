// ============================================================
// Daily Fresh — Order Service (Supabase Integration)
// ============================================================
import { supabase } from './supabase';
import type { CartItem, CustomerOrder } from '../types';
import { generateId } from '../utils/format';

export interface CreateOrderParams {
  phoneNumber: string;
  villaNumber: string;
  customerName?: string;
  items: CartItem[];
  subtotalPaise: number;
  deliveryFeePaise?: number;
  deliveryDate?: string; // YYYY-MM-DD
  paymentMethod?: 'cash_on_delivery' | 'upi';
  notes?: string;
}

export interface SupabaseOrderResult {
  success: boolean;
  orderId?: string;
  error?: string;
}

export const orderService = {
  /**
   * Generate per-user/villa incremental daily order ID: e.g. ORD-164-121426-001
   */
  async generateNextOrderId(villaNumber: string): Promise<string> {
    const cleanVilla =
      villaNumber
        .replace(/villa\s*(no\.?|#|:)?/gi, '')
        .replace(/[^a-zA-Z0-9]/g, '')
        .toUpperCase()
        .slice(0, 8) || 'USER';

    const now = new Date();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const yy = String(now.getFullYear()).slice(-2);
    const dateTag = `${mm}${dd}${yy}`;
    const prefix = `ORD-${cleanVilla}-${dateTag}-`;

    try {
      const { data } = await supabase
        .from('orders')
        .select('id')
        .like('id', `${prefix}%`)
        .order('id', { ascending: false })
        .limit(1);

      if (data && data.length > 0 && typeof data[0].id === 'string') {
        const lastSeqStr = data[0].id.replace(prefix, '');
        const lastSeq = parseInt(lastSeqStr, 10);
        if (!isNaN(lastSeq)) {
          return `${prefix}${String(lastSeq + 1).padStart(3, '0')}`;
        }
      }
    } catch {
      // Fallback to 001 if query fails
    }

    return `${prefix}001`;
  },

  /**
   * Submit a new customer order to Supabase
   */
  async submitOrder(params: CreateOrderParams): Promise<SupabaseOrderResult> {
    let orderId = await this.generateNextOrderId(params.villaNumber);
    const deliveryFee = params.deliveryFeePaise ?? 0;
    const totalPaise = params.subtotalPaise + deliveryFee;
    const deliveryDate = params.deliveryDate || new Date().toISOString().split('T')[0];

    try {
      // 1. Insert order header (with retry in case of concurrent same-millisecond order)
      let orderError: any = null;
      for (let attempt = 0; attempt < 3; attempt++) {
        const res = await supabase
          .from('orders')
          .insert({
            id: orderId,
            customer_phone: params.phoneNumber.trim(),
            villa_number: params.villaNumber.trim(),
            customer_name: params.customerName?.trim() || 'Resident',
            subtotal_paise: params.subtotalPaise,
            delivery_fee_paise: deliveryFee,
            total_paise: totalPaise,
            status: 'confirmed',
            delivery_date: deliveryDate,
            payment_method: params.paymentMethod ?? 'cash_on_delivery',
            payment_status: 'pending',
            notes: params.notes || '',
          })
          .select()
          .single();

        orderError = res.error;
        if (!orderError) break;

        // If duplicate primary key, increment sequence and retry
        if (orderError.code === '23505') {
          const parts = orderId.split('-');
          const lastIdx = parts.length - 1;
          const seq = parseInt(parts[lastIdx] || '1', 10) || 1;
          parts[lastIdx] = String(seq + 1).padStart(3, '0');
          orderId = parts.join('-');
        } else {
          break;
        }
      }

      if (orderError) {
        console.warn('Supabase order insert warning:', orderError);
        // Return orderId anyway for local handling if needed
        return { success: false, orderId, error: orderError.message };
      }

      // 2. Insert order items
      const itemsToInsert = params.items.map((item) => ({
        order_id: orderId,
        product_id: item.product.id,
        product_name: item.product.name,
        category: item.product.categoryId,
        unit: item.product.unit,
        unit_price_paise: item.unitPricePaise,
        quantity: item.quantity,
        total_paise: item.unitPricePaise * item.quantity,
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(itemsToInsert);

      if (itemsError) {
        console.warn('Supabase order_items insert warning:', itemsError);
        return { success: false, orderId, error: itemsError.message };
      }

      return { success: true, orderId };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown database error';
      console.error('Order submission exception:', err);
      return { success: false, orderId, error: msg };
    }
  },

  /**
   * Fetch customer orders by phone number
   */
  async getOrdersByPhone(phone: string) {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*, order_items(*)')
        .eq('customer_phone', phone.trim())
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (err) {
      console.warn('Error fetching orders by phone:', err);
      return [];
    }
  },

  /**
   * Fetch daily aggregated grocery procurement tally (for Admin)
   */
  async getDailyProcurement(date: string) {
    try {
      const { data, error } = await supabase
        .from('order_items')
        .select(`
          product_id,
          product_name,
          category,
          unit,
          quantity,
          orders!inner(delivery_date, status, villa_number)
        `)
        .eq('orders.delivery_date', date)
        .neq('orders.status', 'cancelled');

      if (error) throw error;
      return data || [];
    } catch (err) {
      console.warn('Error fetching daily procurement:', err);
      return [];
    }
  },
};
