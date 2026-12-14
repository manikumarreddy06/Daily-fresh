-- ============================================================
-- Daily Fresh — Push Notifications & Device Tokens Schema
-- Run this in your Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================

-- 1. Store device FCM push tokens
CREATE TABLE IF NOT EXISTS public.device_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    token TEXT UNIQUE NOT NULL,
    platform TEXT NOT NULL DEFAULT 'android',
    customer_phone TEXT,
    villa_number TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_device_tokens_phone ON public.device_tokens(customer_phone);

-- 2. Store broadcast & order notifications
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'broadcast', -- 'broadcast' | 'new_product' | 'order_update'
    target_phone TEXT, -- NULL means broadcast to all users
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 3. Enable RLS
ALTER TABLE public.device_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public device_tokens all" ON public.device_tokens;
CREATE POLICY "Allow public device_tokens all" ON public.device_tokens FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public notifications all" ON public.notifications;
CREATE POLICY "Allow public notifications all" ON public.notifications FOR ALL USING (true) WITH CHECK (true);

-- 4. Enable Realtime on notifications table
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
