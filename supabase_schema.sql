-- ============================================================
-- Daily Fresh — Supabase Database Schema & Setup Script
-- Run this script in your Supabase Dashboard -> SQL Editor
-- ============================================================

-- 1. Create orders table
CREATE TABLE IF NOT EXISTS public.orders (
    id TEXT PRIMARY KEY,
    customer_phone TEXT NOT NULL,
    villa_number TEXT NOT NULL,
    customer_name TEXT,
    subtotal_paise BIGINT NOT NULL DEFAULT 0,
    delivery_fee_paise BIGINT NOT NULL DEFAULT 0,
    total_paise BIGINT NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'procured', 'out_for_delivery', 'delivered', 'cancelled')),
    delivery_date DATE NOT NULL DEFAULT CURRENT_DATE,
    delivery_slot TEXT,
    payment_method TEXT NOT NULL DEFAULT 'cash_on_delivery',
    payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed')),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 2. Create order_items table
CREATE TABLE IF NOT EXISTS public.order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id TEXT NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    product_id TEXT NOT NULL,
    product_name TEXT NOT NULL,
    category TEXT,
    unit TEXT NOT NULL,
    unit_price_paise BIGINT NOT NULL DEFAULT 0,
    quantity NUMERIC NOT NULL DEFAULT 1,
    total_paise BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3. Create indexes for fast lookup and daily tally analytics
CREATE INDEX IF NOT EXISTS idx_orders_delivery_date ON public.orders(delivery_date);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_villa_number ON public.orders(villa_number);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product_name ON public.order_items(product_name);

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- 5. Drop old policies if they exist to allow clean re-runs
DROP POLICY IF EXISTS "Allow public insert to orders" ON public.orders;
DROP POLICY IF EXISTS "Allow public read to orders" ON public.orders;
DROP POLICY IF EXISTS "Allow public update to orders" ON public.orders;
DROP POLICY IF EXISTS "Allow public delete to orders" ON public.orders;

DROP POLICY IF EXISTS "Allow public insert to order_items" ON public.order_items;
DROP POLICY IF EXISTS "Allow public read to order_items" ON public.order_items;
DROP POLICY IF EXISTS "Allow public update to order_items" ON public.order_items;
DROP POLICY IF EXISTS "Allow public delete to order_items" ON public.order_items;

-- 6. Create permissive RLS policies for anonymous and authenticated client usage
CREATE POLICY "Allow public insert to orders" ON public.orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public read to orders" ON public.orders FOR SELECT USING (true);
CREATE POLICY "Allow public update to orders" ON public.orders FOR UPDATE USING (true);
CREATE POLICY "Allow public delete to orders" ON public.orders FOR DELETE USING (true);

CREATE POLICY "Allow public insert to order_items" ON public.order_items FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public read to order_items" ON public.order_items FOR SELECT USING (true);
CREATE POLICY "Allow public update to order_items" ON public.order_items FOR UPDATE USING (true);
CREATE POLICY "Allow public delete to order_items" ON public.order_items FOR DELETE USING (true);

-- 7. Realtime setup: add tables to Supabase Realtime publication
ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;
ALTER PUBLICATION supabase_realtime ADD TABLE public.order_items;
