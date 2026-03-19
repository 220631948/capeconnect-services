import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { stripe, PRICE_ID_TO_TIER } from "@/lib/stripe";
import { createClient } from "@/lib/supabase/server";
import type { SubscriptionTier } from "@/types/database";

// 🔔 Stripe Webhook — the midnight courier who brings news of money
// ⚠️  TEST MODE ONLY — livemode guard blocks any live events
// Technical: HMAC signature verification → event routing → Supabase tenant sync.
//            Always returns 200 so Stripe doesn't retry successfully processed events.

export async function POST(req: NextRequest) {
  const body      = await req.text();
  const signature = req.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err) {
    console.error("[stripe/webhook] Signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  // ⚠️ Hard guard — never process live-mode events in this codebase
  if (event.livemode) {
    console.error("[stripe/webhook] LIVE MODE EVENT BLOCKED — test mode only!");
    return NextResponse.json({ error: "Live mode not permitted" }, { status: 403 });
  }

  const supabase = await createClient();

  try {
    switch (event.type) {

      // ── Checkout session completed ───────────────────────────
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const orgId   = session.metadata?.org_id;
        const tier    = session.metadata?.tier as SubscriptionTier | undefined;

        if (orgId && session.customer) {
          await supabase.from("tenants").update({
            stripe_customer_id: session.customer as string,
            ...(tier ? { subscription_tier: tier } : {}),
            updated_at: new Date().toISOString(),
          }).eq("org_id", orgId);

          try {
            await supabase.from("audit_log").insert({
              action:     "checkout.session.completed",
              table_name: "tenants",
              metadata:   { session_id: session.id, tier, customer: session.customer },
            });
          } catch { /* audit log failure is non-fatal */ }
        }
        break;
      }

      // ── Subscription created / updated ───────────────────────
      case "customer.subscription.created":
      case "customer.subscription.updated": {
        const sub     = event.data.object as Stripe.Subscription;
        const priceId = sub.items.data[0]?.price.id;
        const tier    = (PRICE_ID_TO_TIER[priceId] ?? "free") as SubscriptionTier;

        await supabase.from("tenants").update({
          subscription_tier:      tier,
          stripe_subscription_id: sub.id,
          updated_at:             new Date().toISOString(),
        }).eq("stripe_customer_id", sub.customer as string);

        // Log subscription event — non-fatal if table not ready
        try {
          await supabase.from("subscription_events").insert({
            stripe_customer_id:     sub.customer as string,
            stripe_subscription_id: sub.id,
            event_type:             event.type,
            tier,
            price_id:               priceId,
          });
        } catch { /* non-fatal */ }
        break;
      }

      // ── Subscription cancelled ────────────────────────────────
      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        await supabase.from("tenants").update({
          subscription_tier:      "free",
          stripe_subscription_id: null,
          updated_at:             new Date().toISOString(),
        }).eq("stripe_customer_id", sub.customer as string);
        break;
      }

      // ── Invoice payment succeeded ─────────────────────────────
      case "invoice.payment_succeeded": {
        const invoice = event.data.object as Stripe.Invoice;
        // Stripe SDK v20: pricing.price_details.price (nested path)
        const lineItem = invoice.lines?.data?.[0];
        const priceRef = lineItem?.pricing?.price_details?.price;
        const priceId = typeof priceRef === "string" ? priceRef : priceRef?.id;
        if (!priceId || !invoice.customer) break;

        const tier = (PRICE_ID_TO_TIER[priceId] ?? "free") as SubscriptionTier;
        await supabase.from("tenants").update({
          subscription_tier: tier,
          updated_at:        new Date().toISOString(),
        }).eq("stripe_customer_id", invoice.customer as string);
        break;
      }

      // ── Invoice payment failed (log, don't immediately downgrade) ─
      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        if (!invoice.customer) break;
        try {
          await supabase.from("audit_log").insert({
            action:     "invoice.payment_failed",
            table_name: "tenants",
            metadata:   { customer: invoice.customer, invoice_id: invoice.id },
          });
        } catch { /* non-fatal */ }
        break;
      }

      // ── Booking payment intent succeeded ──────────────────────
      case "payment_intent.succeeded": {
        const pi = event.data.object as Stripe.PaymentIntent;
        const bookingId = pi.metadata?.booking_id;
        if (!bookingId) break;
        await supabase.from("bookings").update({
          status:                   "confirmed",
          stripe_payment_intent_id: pi.id,
          updated_at:               new Date().toISOString(),
        }).eq("id", bookingId);
        break;
      }

      case "payment_intent.payment_failed": {
        const pi = event.data.object as Stripe.PaymentIntent;
        const bookingId = pi.metadata?.booking_id;
        if (!bookingId) break;
        await supabase.from("bookings").update({
          status: "cancelled", updated_at: new Date().toISOString(),
        }).eq("id", bookingId).eq("status", "pending");
        break;
      }

      default:
        console.log(`[stripe/webhook] Unhandled: ${event.type}`);
    }
  } catch (err) {
    console.error("[stripe/webhook] Processing error:", err);
  }

  return NextResponse.json({ received: true });
}
