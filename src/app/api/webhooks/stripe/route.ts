import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { SubscriptionTier } from "@/types/supabase";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  // Lazy import Stripe — avoids build-time "apiKey not provided" errors
  const Stripe = (await import("stripe")).default;
  const { PRICE_ID_TO_TIER } = await import("@/lib/stripe");

  const body      = await req.text();
  const signature = req.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature" }, { status: 400 });
  }
  if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_WEBHOOK_SECRET) {
    console.warn("[stripe/webhook] Stripe keys not configured — skipping");
    return NextResponse.json({ received: true, note: "Stripe not configured" });
  }

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2026-02-25.clover" });

  let event: import("stripe").Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error("[stripe/webhook] Signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.livemode) {
    console.error("[stripe/webhook] LIVE MODE BLOCKED");
    return NextResponse.json({ error: "Live mode not permitted" }, { status: 403 });
  }

  const supabase = await createClient();

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as import("stripe").Stripe.Checkout.Session;
        const orgId   = session.metadata?.org_id;
        const tier    = session.metadata?.tier as SubscriptionTier | undefined;
        if (orgId && session.customer) {
          await supabase.from("tenants").update({
            stripe_customer_id: session.customer as string,
            ...(tier ? { subscription_tier: tier } : {}),
            updated_at: new Date().toISOString(),
          }).eq("org_id", orgId);
          try { await supabase.from("audit_log").insert({ action: "checkout.session.completed", table_name: "tenants", metadata: { session_id: session.id, tier } }); } catch { /* non-fatal */ }
        }
        break;
      }
      case "customer.subscription.created":
      case "customer.subscription.updated": {
        const sub     = event.data.object as import("stripe").Stripe.Subscription;
        const priceId = sub.items.data[0]?.price.id;
        const tier    = (PRICE_ID_TO_TIER[priceId] ?? "free") as SubscriptionTier;
        await supabase.from("tenants").update({ subscription_tier: tier, stripe_subscription_id: sub.id, updated_at: new Date().toISOString() }).eq("stripe_customer_id", sub.customer as string);
        try { await supabase.from("subscription_events").insert({ stripe_customer_id: sub.customer as string, stripe_subscription_id: sub.id, event_type: event.type, tier, price_id: priceId }); } catch { /* non-fatal */ }
        break;
      }
      case "customer.subscription.deleted": {
        const sub = event.data.object as import("stripe").Stripe.Subscription;
        await supabase.from("tenants").update({ subscription_tier: "free", stripe_subscription_id: null, updated_at: new Date().toISOString() }).eq("stripe_customer_id", sub.customer as string);
        break;
      }
      case "invoice.payment_succeeded": {
        const invoice = event.data.object as import("stripe").Stripe.Invoice;
        const priceId = invoice.lines?.data?.[0]?.pricing?.price_details?.price;
        const resolvedId = typeof priceId === "string" ? priceId : priceId?.id;
        if (!resolvedId || !invoice.customer) break;
        const tier = (PRICE_ID_TO_TIER[resolvedId] ?? "free") as SubscriptionTier;
        await supabase.from("tenants").update({ subscription_tier: tier, updated_at: new Date().toISOString() }).eq("stripe_customer_id", invoice.customer as string);
        break;
      }
      case "invoice.payment_failed": {
        const invoice = event.data.object as import("stripe").Stripe.Invoice;
        if (!invoice.customer) break;
        try { await supabase.from("audit_log").insert({ action: "invoice.payment_failed", table_name: "tenants", metadata: { customer: invoice.customer, invoice_id: invoice.id } }); } catch { /* non-fatal */ }
        break;
      }
      case "payment_intent.succeeded": {
        const pi = event.data.object as import("stripe").Stripe.PaymentIntent;
        const bookingId = pi.metadata?.booking_id;
        if (!bookingId) break;
        await supabase.from("bookings").update({ status: "confirmed", stripe_payment_intent_id: pi.id, updated_at: new Date().toISOString() }).eq("id", bookingId);
        break;
      }
      case "payment_intent.payment_failed": {
        const pi = event.data.object as import("stripe").Stripe.PaymentIntent;
        const bookingId = pi.metadata?.booking_id;
        if (!bookingId) break;
        await supabase.from("bookings").update({ status: "cancelled", updated_at: new Date().toISOString() }).eq("id", bookingId).eq("status", "pending");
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
