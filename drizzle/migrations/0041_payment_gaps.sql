ALTER TABLE public.donation_subscriptions ALTER COLUMN user_id DROP NOT NULL;
ALTER TABLE public.donation_subscriptions ADD COLUMN IF NOT EXISTS email text;
ALTER TABLE public.tier_subscriptions ADD COLUMN IF NOT EXISTS pending_tier_id uuid REFERENCES public.storage_tiers(id);
CREATE INDEX IF NOT EXISTS tier_subscriptions_pending_tier_id_idx ON public.tier_subscriptions (pending_tier_id);
ALTER TABLE public.donations ADD COLUMN IF NOT EXISTS receipt_sent_at timestamptz;
CREATE INDEX IF NOT EXISTS donations_user_id_idx ON public.donations (user_id);
CREATE INDEX IF NOT EXISTS donations_payment_intent_idx ON public.donations (stripe_payment_intent_id);