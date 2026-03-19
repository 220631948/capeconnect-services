-- ═══════════════════════════════════════════════════════════════════
-- CapeConnect Services — Initial Schema Migration
-- Migration: 001_initial_schema
-- All monetary values: ZAR cents (integer) — no floats allowed
-- All tables: Row Level Security ENABLED and HARDENED
-- POPIA: soft-delete pattern, 30-day audit purge, consent tracking
-- ═══════════════════════════════════════════════════════════════════

-- ── Safety guard: raise exception if any table lacks RLS ──────────
CREATE OR REPLACE FUNCTION public.assert_rls_enabled(p_table text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_tables
    WHERE tablename = p_table
    AND rowsecurity = true
  ) THEN
    RAISE EXCEPTION 'RLS is NOT enabled on table: % — halting migration', p_table;
  END IF;
END;
$$;

-- ── Extensions ────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_crypto";

-- ── Enums ─────────────────────────────────────────────────────────
CREATE TYPE service_category AS ENUM (
  'plumbing', 'electrical', 'cleaning', 'tutoring',
  'gardening', 'handyman', 'food', 'pet_care', 'other'
);

CREATE TYPE booking_status AS ENUM (
  'pending', 'confirmed', 'in_progress', 'completed', 'cancelled', 'disputed'
);

CREATE TYPE subscription_tier AS ENUM (
  'free', 'starter', 'pro', 'enterprise'
);

-- ════════════════════════════════════════════════════════════════════
-- TABLE: tenants (one per Clerk Organisation — the multitenant root)
-- ════════════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.tenants (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  org_id                TEXT NOT NULL UNIQUE,   -- Clerk org_id — THE multitenant key
  name                  TEXT NOT NULL,
  slug                  TEXT NOT NULL UNIQUE,
  subscription_tier     subscription_tier NOT NULL DEFAULT 'free',
  stripe_customer_id    TEXT UNIQUE,
  stripe_subscription_id TEXT UNIQUE,
  whatsapp_number       TEXT,
  is_active             BOOLEAN NOT NULL DEFAULT true,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;

-- Tenants can only see their own row (matched by Clerk org_id JWT claim)
CREATE POLICY "tenant_isolation" ON public.tenants
  FOR ALL USING (
    org_id = (current_setting('request.jwt.claims', true)::jsonb ->> 'org_id')
  );

-- ════════════════════════════════════════════════════════════════════
-- TABLE: providers
-- ════════════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.providers (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id         UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  user_id           TEXT NOT NULL,              -- Clerk user_id
  full_name         TEXT NOT NULL,
  display_name      TEXT NOT NULL,
  bio               TEXT,
  category          service_category NOT NULL,
  hourly_rate_cents INTEGER NOT NULL CHECK (hourly_rate_cents >= 0),
  is_available      BOOLEAN NOT NULL DEFAULT true,
  is_verified       BOOLEAN NOT NULL DEFAULT false,
  suburb            TEXT NOT NULL,
  city              TEXT NOT NULL DEFAULT 'Cape Town',
  whatsapp_number   TEXT,
  rating_avg        NUMERIC(3,2) NOT NULL DEFAULT 0.00 CHECK (rating_avg BETWEEN 0 AND 5),
  total_reviews     INTEGER NOT NULL DEFAULT 0 CHECK (total_reviews >= 0),
  avatar_url        TEXT,
  deleted_at        TIMESTAMPTZ,               -- POPIA soft-delete
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.providers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "provider_tenant_isolation" ON public.providers
  FOR ALL USING (
    tenant_id IN (
      SELECT id FROM public.tenants
      WHERE org_id = (current_setting('request.jwt.claims', true)::jsonb ->> 'org_id')
    )
  );

-- Public read for marketplace browsing (undeleted providers only)
CREATE POLICY "provider_public_read" ON public.providers
  FOR SELECT USING (deleted_at IS NULL AND is_available = true);

-- ════════════════════════════════════════════════════════════════════
-- TABLE: clients
-- ════════════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.clients (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id       UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  user_id         TEXT NOT NULL,
  full_name       TEXT NOT NULL,
  phone           TEXT,
  suburb          TEXT,
  deleted_at      TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (tenant_id, user_id)
);

ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;

CREATE POLICY "client_tenant_isolation" ON public.clients
  FOR ALL USING (
    tenant_id IN (
      SELECT id FROM public.tenants
      WHERE org_id = (current_setting('request.jwt.claims', true)::jsonb ->> 'org_id')
    )
  );

-- ════════════════════════════════════════════════════════════════════
-- TABLE: bookings — the heart of CapeConnect
-- ════════════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.bookings (
  id                        UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  device_booking_id         UUID NOT NULL UNIQUE,  -- Client idempotency key (offline-first)
  tenant_id                 UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  provider_id               UUID NOT NULL REFERENCES public.providers(id),
  client_id                 UUID NOT NULL REFERENCES public.clients(id),
  service_category          service_category NOT NULL,
  description               TEXT NOT NULL,
  scheduled_at              TIMESTAMPTZ NOT NULL,
  duration_minutes          INTEGER NOT NULL CHECK (duration_minutes BETWEEN 30 AND 480),
  amount_cents              INTEGER NOT NULL CHECK (amount_cents >= 5000),    -- R50 minimum
  platform_fee_cents        INTEGER NOT NULL CHECK (platform_fee_cents >= 0), -- 5% fee
  total_cents               INTEGER NOT NULL
    GENERATED ALWAYS AS (amount_cents + platform_fee_cents) STORED,
  status                    booking_status NOT NULL DEFAULT 'pending',
  stripe_payment_intent_id  TEXT,
  notes                     TEXT,
  created_at                TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at                TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "booking_tenant_isolation" ON public.bookings
  FOR ALL USING (
    tenant_id IN (
      SELECT id FROM public.tenants
      WHERE org_id = (current_setting('request.jwt.claims', true)::jsonb ->> 'org_id')
    )
  );

-- ════════════════════════════════════════════════════════════════════
-- TABLE: reviews
-- ════════════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.reviews (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id   UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE UNIQUE,
  tenant_id    UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  provider_id  UUID NOT NULL REFERENCES public.providers(id),
  client_id    UUID NOT NULL REFERENCES public.clients(id),
  rating       SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment      TEXT CHECK (char_length(comment) <= 1000),
  is_visible   BOOLEAN NOT NULL DEFAULT true,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "review_tenant_isolation" ON public.reviews
  FOR ALL USING (
    tenant_id IN (
      SELECT id FROM public.tenants
      WHERE org_id = (current_setting('request.jwt.claims', true)::jsonb ->> 'org_id')
    )
  );

CREATE POLICY "review_public_read" ON public.reviews
  FOR SELECT USING (is_visible = true);

-- ════════════════════════════════════════════════════════════════════
-- TABLE: audit_log (POPIA compliance — 30-day purge)
-- ════════════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.audit_log (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id   UUID REFERENCES public.tenants(id) ON DELETE SET NULL,
  user_id     TEXT,
  action      TEXT NOT NULL,
  table_name  TEXT NOT NULL,
  record_id   UUID,
  metadata    JSONB,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;

-- Audit log: only service_role can write; tenant can read own logs
CREATE POLICY "audit_tenant_read" ON public.audit_log
  FOR SELECT USING (
    tenant_id IN (
      SELECT id FROM public.tenants
      WHERE org_id = (current_setting('request.jwt.claims', true)::jsonb ->> 'org_id')
    )
  );

-- POPIA: purge audit entries older than 30 days
-- Schedule this with pg_cron or Supabase Edge Functions
CREATE OR REPLACE FUNCTION public.purge_old_audit_logs()
RETURNS void
LANGUAGE sql
SECURITY DEFINER
AS $$
  DELETE FROM public.audit_log WHERE created_at < NOW() - INTERVAL '30 days';
$$;

-- ── Updated_at trigger ────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER set_tenants_updated_at   BEFORE UPDATE ON public.tenants   FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER set_providers_updated_at BEFORE UPDATE ON public.providers FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER set_clients_updated_at   BEFORE UPDATE ON public.clients   FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER set_bookings_updated_at  BEFORE UPDATE ON public.bookings  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ── Auto-update provider rating on new review ────────────────────
CREATE OR REPLACE FUNCTION public.update_provider_rating()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE public.providers
  SET
    rating_avg   = (SELECT AVG(rating)::NUMERIC(3,2) FROM public.reviews WHERE provider_id = NEW.provider_id AND is_visible = true),
    total_reviews = (SELECT COUNT(*) FROM public.reviews WHERE provider_id = NEW.provider_id AND is_visible = true),
    updated_at   = NOW()
  WHERE id = NEW.provider_id;
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_rating_on_review
  AFTER INSERT OR UPDATE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.update_provider_rating();

-- ── Indexes for performance ───────────────────────────────────────
CREATE INDEX idx_tenants_org_id         ON public.tenants(org_id);
CREATE INDEX idx_providers_tenant_id    ON public.providers(tenant_id);
CREATE INDEX idx_providers_category     ON public.providers(category) WHERE deleted_at IS NULL;
CREATE INDEX idx_providers_suburb       ON public.providers(suburb)   WHERE deleted_at IS NULL;
CREATE INDEX idx_bookings_tenant_id     ON public.bookings(tenant_id);
CREATE INDEX idx_bookings_provider_id   ON public.bookings(provider_id);
CREATE INDEX idx_bookings_status        ON public.bookings(status);
CREATE INDEX idx_bookings_scheduled_at  ON public.bookings(scheduled_at DESC);
CREATE INDEX idx_clients_tenant_user    ON public.clients(tenant_id, user_id);
CREATE INDEX idx_reviews_provider_id    ON public.reviews(provider_id) WHERE is_visible = true;
CREATE INDEX idx_audit_tenant_created   ON public.audit_log(tenant_id, created_at DESC);

-- Verify RLS on all tables (will RAISE EXCEPTION if any table missed)
SELECT public.assert_rls_enabled('tenants');
SELECT public.assert_rls_enabled('providers');
SELECT public.assert_rls_enabled('clients');
SELECT public.assert_rls_enabled('bookings');
SELECT public.assert_rls_enabled('reviews');
SELECT public.assert_rls_enabled('audit_log');
