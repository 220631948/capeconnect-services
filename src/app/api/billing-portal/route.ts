import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createClient } from "@/lib/supabase/server";
import type { TenantRow } from "@/types/supabase";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    // Guard: require Stripe key at runtime, not build time
    if (!process.env.STRIPE_SECRET_KEY) {
      return NextResponse.json({ error: "Stripe not configured" }, { status: 503 });
    }

    const { userId, orgId } = await auth();
    if (!userId || !orgId) {
      return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    }

    // Lazy-load Stripe to avoid build-time errors
    const { stripe } = await import("@/lib/stripe");

    const supabase = await createClient();
    const { data: tenant } = await supabase
      .from("tenants")
      .select("id, stripe_customer_id")
      .eq("org_id", orgId)
      .single() as { data: Pick<TenantRow, "id" | "stripe_customer_id"> | null; error: unknown };

    if (!tenant?.stripe_customer_id) {
      return NextResponse.json(
        { error: "No billing account found — complete your first subscription first." },
        { status: 404 }
      );
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://cape-connect-alpha.vercel.app";
    const session = await stripe.billingPortal.sessions.create({
      customer:   tenant.stripe_customer_id,
      return_url: `${appUrl}/dashboard?from=billing`,
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("[billing-portal/POST]", err);
    return NextResponse.json({ error: "Could not open billing portal" }, { status: 500 });
  }
}
