import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createClient } from "@/lib/supabase/server";
import { z } from "zod";
import type { TenantRow } from "@/types/supabase";

export const dynamic = "force-dynamic";

const CheckoutSchema = z.object({
  tier: z.enum(["starter", "pro", "enterprise"]),
});

export async function POST(req: NextRequest) {
  try {
    if (!process.env.STRIPE_SECRET_KEY) {
      return NextResponse.json({ error: "Stripe not configured" }, { status: 503 });
    }

    const { userId, orgId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    if (!orgId)  return NextResponse.json({ error: "No organisation selected" }, { status: 403 });

    const body = await req.json().catch(() => null);
    const parsed = CheckoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid tier", details: parsed.error.flatten() }, { status: 422 });
    }
    const { tier } = parsed.data;

    // Lazy-load to avoid build-time env errors
    const { stripe, STRIPE_PRICES } = await import("@/lib/stripe");
    const priceConfig = STRIPE_PRICES[tier];

    const supabase = await createClient();
    const { data: tenant } = await supabase
      .from("tenants")
      .select("id, stripe_customer_id, name, subscription_tier")
      .eq("org_id", orgId)
      .single() as { data: Pick<TenantRow, "id" | "stripe_customer_id" | "name" | "subscription_tier"> | null; error: unknown };

    if (!tenant) {
      return NextResponse.json({ error: "Tenant not found — create a workspace first" }, { status: 404 });
    }

    if (tenant.subscription_tier === tier) {
      return NextResponse.json({ error: `Already on ${tier} plan`, payment_link: priceConfig.paymentLink }, { status: 409 });
    }

    let customerId = tenant.stripe_customer_id;
    if (!customerId) {
      const customer = await stripe.customers.create({
        metadata: { org_id: orgId, tenant_id: tenant.id, user_id: userId },
        description: `CapeConnect: ${tenant.name}`,
      });
      customerId = customer.id;
      await supabase.from("tenants").update({ stripe_customer_id: customerId, updated_at: new Date().toISOString() }).eq("id", tenant.id);
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://cape-connect-alpha.vercel.app";
    const session = await stripe.checkout.sessions.create({
      customer:   customerId,
      mode:       "subscription",
      line_items: [{ price: priceConfig.priceId, quantity: 1 }],
      success_url: `${appUrl}/dashboard?upgrade=success&tier=${tier}`,
      cancel_url:  `${appUrl}/pricing?upgrade=cancelled`,
      metadata:    { org_id: orgId, tenant_id: tenant.id, tier },
      subscription_data: { metadata: { org_id: orgId, tenant_id: tenant.id } },
      allow_promotion_codes: true,
    });

    return NextResponse.json({ url: session.url, session_id: session.id });
  } catch (err) {
    console.error("[checkout/POST]", err);
    return NextResponse.json({ error: "Failed to create checkout session" }, { status: 500 });
  }
}

export async function GET() {
  const { STRIPE_PRICES } = await import("@/lib/stripe");
  return NextResponse.json({
    tiers: Object.entries(STRIPE_PRICES).map(([key, cfg]) => ({
      tier: key, label: cfg.label, amountCents: cfg.amountCents,
      display: cfg.amountDisplay, paymentLink: cfg.paymentLink, bookingLimit: cfg.bookingLimit,
    })),
    platformFeePercent: 5, currency: "ZAR",
  });
}
