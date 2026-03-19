import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { createClient } from "@/lib/supabase/server";
import type { TenantRow, SubscriptionTier } from "@/types/database";

// 💳 Stripe Webhook Handler — the midnight postman who knocks with money news
// CRITICAL: Stripe test mode ONLY — real money must NEVER flow through this system
// Technical: webhook signature verification → event routing → Supabase tenant updates

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-02-24.acacia",
});

// Map Stripe price IDs to CapeConnect subscription tiers
// These are PLACEHOLDER test-mode price IDs — replace after Stripe product creation
const PRICE_ID_TO_TIER: Record<string, SubscriptionTier> = {
  [process.env.STRIPE_PRICE_STARTER    ?? "price_starter_placeholder"]: "starter",
  [process.env.STRIPE_PRICE_PRO        ?? "price_pro_placeholder"]:     "pro",
  [process.env.STRIPE_PRICE_ENTERPRISE ?? "price_enterprise_placeholder"]: "enterprise",
};

export async function POST(req: NextRequest) {
  const body      = await req.text();
  const signature = req.headers.get("stripe-signature");

  if (!signature) {
    console.warn("[stripe/webhook] Missing stripe-signature header");
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  // ── 1. Verify webhook authenticity ────────────────────────────
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error("[stripe/webhook] Signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const supabase = await createClient();

  // ── 2. Route events ───────────────────────────────────────────
  try {
    switch (event.type) {

      // ── Customer subscription created / updated ──────────────
      case "customer.subscription.created":
      case "customer.subscription.updated": {
        const sub = event.data.object as Stripe.Subscription;
        const priceId = sub.items.data[0]?.price.id;
        const tier: SubscriptionTier = PRICE_ID_TO_TIER[priceId] ?? "free";

        const { error } = await supabase
          .from("tenants")
          .update({
            subscription_tier:       tier,
            stripe_subscription_id:  sub.id,
            updated_at:              new Date().toISOString(),
          })
          .eq("stripe_customer_id", sub.customer as string);

        if (error) console.error("[stripe/webhook] tenant update error:", error);
        break;
      }

      // ── Subscription cancelled / unpaid ─────────────────────
      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        const { error } = await supabase
          .from("tenants")
          .update({
            subscription_tier:      "free",
            stripe_subscription_id: null,
            updated_at:             new Date().toISOString(),
          })
          .eq("stripe_customer_id", sub.customer as string);

        if (error) console.error("[stripe/webhook] tenant downgrade error:", error);
        break;
      }

      // ── Payment intent succeeded (booking payment) ───────────
      case "payment_intent.succeeded": {
        const pi = event.data.object as Stripe.PaymentIntent;
        const bookingId = pi.metadata?.booking_id;
        if (!bookingId) break;

        const { error } = await supabase
          .from("bookings")
          .update({
            status:                  "confirmed",
            stripe_payment_intent_id: pi.id,
            updated_at:              new Date().toISOString(),
          })
          .eq("id", bookingId);

        if (error) console.error("[stripe/webhook] booking confirm error:", error);
        break;
      }

      // ── Payment intent failed ────────────────────────────────
      case "payment_intent.payment_failed": {
        const pi = event.data.object as Stripe.PaymentIntent;
        const bookingId = pi.metadata?.booking_id;
        if (!bookingId) break;

        const { error } = await supabase
          .from("bookings")
          .update({
            status:     "cancelled",
            updated_at: new Date().toISOString(),
          })
          .eq("id", bookingId)
          .eq("status", "pending");

        if (error) console.error("[stripe/webhook] booking cancel error:", error);
        break;
      }

      // ── Checkout session completed (onboarding) ──────────────
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const orgId   = session.metadata?.org_id;
        if (!orgId || !session.customer) break;

        const { error } = await supabase
          .from("tenants")
          .update({
            stripe_customer_id: session.customer as string,
            updated_at:         new Date().toISOString(),
          })
          .eq("org_id", orgId);

        if (error) console.error("[stripe/webhook] customer link error:", error);
        break;
      }

      default:
        // Log unhandled events for future routing decisions
        console.log(`[stripe/webhook] Unhandled event: ${event.type}`);
    }
  } catch (err) {
    console.error("[stripe/webhook] Event processing error:", err);
    // Still return 200 — Stripe retries on non-2xx; we log, not re-throw
  }

  // Always return 200 so Stripe doesn't retry successfully processed events
  return NextResponse.json({ received: true });
}

// Disable body parsing — Stripe needs the raw body for signature verification
export const config = { api: { bodyParser: false } };
