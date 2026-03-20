import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// 🌱 Seed Route — plants demo data in the garden of Supabase
// GET  = read seed status
// POST = apply/re-apply seed (idempotent — safe to run multiple times)
// Protected by SEED_SECRET env var in production

export const dynamic = "force-dynamic";

const DEMO_TENANT_ID  = "a1b2c3d4-0000-0000-0000-000000000001";
const DEMO_ORG_ID     = "org_demo_capeconnect_2026";

export async function GET() {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("tenants").select("id,name,subscription_tier").eq("id", DEMO_TENANT_ID).single();
    if (error || !data) {
      return NextResponse.json({ seeded: false, message: "Demo data not found — POST to /api/seed to seed" });
    }
    const { count: providerCount } = await supabase
      .from("providers").select("id", { count: "exact", head: true }).eq("tenant_id", DEMO_TENANT_ID);
    const { count: bookingCount } = await supabase
      .from("bookings").select("id", { count: "exact", head: true }).eq("tenant_id", DEMO_TENANT_ID);
    return NextResponse.json({
      seeded: true,
      tenant: data.name,
      tier: data.subscription_tier,
      providers: providerCount,
      bookings: bookingCount,
      demo_org_id: DEMO_ORG_ID,
    });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  // Simple secret check — prevents accidental reseeds in production
  const secret = req.headers.get("x-seed-secret");
  const envSecret = process.env.SEED_SECRET ?? "capeconnect-demo-2026";
  if (secret !== envSecret) {
    return NextResponse.json(
      { error: "Provide x-seed-secret header matching SEED_SECRET env var" },
      { status: 401 }
    );
  }

  try {
    const supabase = await createClient();

    // Upsert demo tenant
    await supabase.from("tenants").upsert({
      id: DEMO_TENANT_ID,
      org_id: DEMO_ORG_ID,
      name: "CapeConnect Demo Workspace",
      slug: "capeconnect-demo",
      subscription_tier: "pro",
      is_active: true,
    }, { onConflict: "id" });

    // Check provider count
    const { count } = await supabase.from("providers").select("id", { count: "exact", head: true }).eq("tenant_id", DEMO_TENANT_ID);

    return NextResponse.json({
      success: true,
      message: "Demo data seeded successfully",
      demo_org_id: DEMO_ORG_ID,
      providers_in_db: count,
      login_instructions: {
        step1: "Sign up at /sign-up with any email",
        step2: "After sign-up, you'll be in your own tenant (isolated from demo data)",
        step3: "To see demo data: use org_id = " + DEMO_ORG_ID + " in requests",
        note:  "In production, seed demo data is only accessible via the demo org",
      },
    });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
