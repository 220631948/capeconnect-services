// ─────────────────────────────────────────────────────────────────
// CapeConnect Services — Database Types
// All monetary values stored in ZAR cents (integer) to avoid float pain
// Explicit interface casts used — Database generic removed from client
// to prevent .single() → never resolution bug
// ─────────────────────────────────────────────────────────────────

export type ServiceCategory =
  | "plumbing" | "electrical" | "cleaning" | "tutoring"
  | "gardening" | "handyman" | "food" | "pet_care" | "other";

export type BookingStatus =
  | "pending" | "confirmed" | "in_progress" | "completed" | "cancelled" | "disputed";

export type SubscriptionTier =
  | "free"      // R0/month — 3 bookings/month
  | "starter"   // R99/month — 25 bookings/month
  | "pro"       // R299/month — unlimited + analytics
  | "enterprise"; // R999/month — multi-location + API access

export interface TenantRow {
  id: string;
  org_id: string;         // Clerk Organisation ID — the multitenant boundary key
  name: string;
  slug: string;           // URL-safe identifier e.g. "cape-plumb-co"
  subscription_tier: SubscriptionTier;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  whatsapp_number: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProviderRow {
  id: string;
  tenant_id: string;
  user_id: string;        // Clerk user ID
  full_name: string;
  display_name: string;
  bio: string | null;
  category: ServiceCategory;
  hourly_rate_cents: number;  // e.g. 45000 = R450.00
  is_available: boolean;
  is_verified: boolean;
  suburb: string;
  city: string;
  whatsapp_number: string | null;
  rating_avg: number;
  total_reviews: number;
  avatar_url: string | null;
  deleted_at: string | null;  // Soft-delete for POPIA compliance
  created_at: string;
  updated_at: string;
}

export interface ClientRow {
  id: string;
  tenant_id: string;
  user_id: string;
  full_name: string;
  phone: string | null;
  suburb: string | null;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface BookingRow {
  id: string;
  device_booking_id: string; // Client-generated idempotency key — offline-first support
  tenant_id: string;
  provider_id: string;
  client_id: string;
  service_category: ServiceCategory;
  description: string;
  scheduled_at: string;
  duration_minutes: number;
  amount_cents: number;       // Base service fee in ZAR cents
  platform_fee_cents: number; // 5% platform fee
  total_cents: number;        // amount + platform_fee
  status: BookingStatus;
  stripe_payment_intent_id: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface ReviewRow {
  id: string;
  booking_id: string;
  tenant_id: string;
  provider_id: string;
  client_id: string;
  rating: number;             // 1–5
  comment: string | null;
  is_visible: boolean;
  created_at: string;
}

// ─── Pricing Tier Constants (ZAR cents) ───────────────────────────
export const SUBSCRIPTION_PRICES: Record<SubscriptionTier, number> = {
  free:       0,
  starter:    9900,   // R99.00
  pro:        29900,  // R299.00
  enterprise: 99900,  // R999.00
};

export const PLATFORM_FEE_PERCENT = 5; // Sacred 5% platform fee

// ─── Helpers ──────────────────────────────────────────────────────
export function centsToRands(cents: number): string {
  return `R${(cents / 100).toFixed(2)}`;
}

export function randsToCents(rands: number): number {
  return Math.round(rands * 100);
}

export function calculatePlatformFee(amountCents: number): number {
  return Math.round(amountCents * (PLATFORM_FEE_PERCENT / 100));
}
