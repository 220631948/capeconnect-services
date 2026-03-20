import { NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { createReadonlyClient } from "@/lib/supabase/server";

// 🩺 Auth Health Check — diagnoses login issues
// Checks: Clerk auth, org membership, Supabase connection, RLS access
export const dynamic = "force-dynamic";

export async function GET() {
  const checks: Record<string, unknown> = {};
  const issues: string[] = [];

  // ── 1. Clerk env vars ──────────────────────────────────────
  const clerkPubKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "";
  checks.clerk_publishable_key = clerkPubKey
    ? `✅ present (${clerkPubKey.slice(0, 12)}...)`
    : "❌ MISSING — add NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY to Vercel env vars";
  if (!clerkPubKey) issues.push("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY missing");

  checks.clerk_secret_key = process.env.CLERK_SECRET_KEY
    ? "✅ present"
    : "❌ MISSING — add CLERK_SECRET_KEY to Vercel env vars";
  if (!process.env.CLERK_SECRET_KEY) issues.push("CLERK_SECRET_KEY missing");

  // ── 2. Supabase env vars ───────────────────────────────────
  const sbUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  checks.supabase_url = sbUrl
    ? `✅ ${sbUrl}`
    : "❌ MISSING — add NEXT_PUBLIC_SUPABASE_URL";
  if (!sbUrl) issues.push("NEXT_PUBLIC_SUPABASE_URL missing");

  checks.supabase_anon_key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ? "✅ present"
    : "❌ MISSING — add NEXT_PUBLIC_SUPABASE_ANON_KEY";
  if (!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) issues.push("NEXT_PUBLIC_SUPABASE_ANON_KEY missing");

  // ── 3. Stripe env vars ─────────────────────────────────────
  const stripeKey = process.env.STRIPE_SECRET_KEY ?? "";
  checks.stripe_mode = stripeKey.startsWith("sk_test_")
    ? "✅ TEST MODE (correct)"
    : stripeKey.startsWith("sk_live_")
    ? "🚨 LIVE MODE DETECTED — should be sk_test_ only!"
    : "⚠️ STRIPE_SECRET_KEY missing or invalid";

  // ── 4. Clerk auth state ────────────────────────────────────
  try {
    const { userId, orgId } = await auth();
    checks.clerk_auth = {
      authenticated: !!userId,
      userId:        userId ? `✅ ${userId.slice(0, 16)}...` : "❌ Not signed in",
      orgId:         orgId  ? `✅ ${orgId}`                 : "⚠️ No org selected — user needs to create/join an org",
    };
    if (!userId)  issues.push("User not authenticated — sign in at /sign-in");
    if (!orgId)   issues.push("No org selected — visit /dashboard/select-org or create an org in Clerk");

    if (userId) {
      const user = await currentUser();
      checks.user_email = user?.emailAddresses?.[0]?.emailAddress ?? "unknown";
    }
  } catch (err) {
    checks.clerk_auth = `❌ Clerk error: ${String(err)}`;
    issues.push("Clerk auth threw an error — check CLERK_SECRET_KEY");
  }

  // ── 5. Supabase connectivity ───────────────────────────────
  try {
    const supabase = await createReadonlyClient();
    const { error } = await supabase.from("tenants").select("id").limit(1);
    checks.supabase_connection = error
      ? `❌ Query failed: ${error.message}`
      : "✅ Connected — tenants table reachable";
    if (error) issues.push(`Supabase query failed: ${error.message}`);
  } catch (err) {
    checks.supabase_connection = `❌ Connection error: ${String(err)}`;
    issues.push("Supabase connection failed");
  }

  // ── 6. Demo seed data ──────────────────────────────────────
  try {
    const supabase = await createReadonlyClient();
    const { count: provCount } = await supabase
      .from("providers").select("id", { count: "exact", head: true });
    checks.seed_data = {
      providers_visible: provCount ?? 0,
      note: provCount && provCount > 0
        ? `✅ ${provCount} providers in DB`
        : "⚠️ No providers visible — may be RLS filtered or not seeded yet",
    };
  } catch (err) {
    checks.seed_data = `❌ ${String(err)}`;
  }

  // ── Summary ────────────────────────────────────────────────
  const healthy = issues.length === 0;

  return NextResponse.json({
    healthy,
    issues: issues.length > 0 ? issues : ["None — all checks passed! 🎉"],
    checks,
    app_urls: {
      landing:  process.env.NEXT_PUBLIC_APP_URL ?? "https://cape-connect-alpha.vercel.app",
      sign_in:  `${process.env.NEXT_PUBLIC_APP_URL ?? "https://cape-connect-alpha.vercel.app"}/sign-in`,
      sign_up:  `${process.env.NEXT_PUBLIC_APP_URL ?? "https://cape-connect-alpha.vercel.app"}/sign-up`,
      dashboard:`${process.env.NEXT_PUBLIC_APP_URL ?? "https://cape-connect-alpha.vercel.app"}/dashboard`,
      seed:     `${process.env.NEXT_PUBLIC_APP_URL ?? "https://cape-connect-alpha.vercel.app"}/api/seed`,
      pricing:  `${process.env.NEXT_PUBLIC_APP_URL ?? "https://cape-connect-alpha.vercel.app"}/pricing`,
    },
    clerk_setup_guide: {
      step1: "Clerk Dashboard → https://dashboard.clerk.com → Your App",
      step2: "Configure → Paths → Sign-in URL: /sign-in | Sign-up URL: /sign-up | After sign-in: /dashboard",
      step3: "Configure → Domains → Add: https://cape-connect-alpha.vercel.app",
      step4: "JWT Templates → New → Name: supabase → Claims: {\"org_id\": \"{{org.id}}\"}",
      step5: "Paste JWT signing key into Supabase Dashboard → Auth → JWT Settings",
      common_issues: [
        "403 on dashboard → org_id missing from JWT → do step 4+5 above",
        "Redirect loop → check Sign-in URL is /sign-in not /login",
        "Blank page after login → NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY wrong env",
        "Cannot find module → clear .next cache and redeploy",
      ],
    },
  }, {
    status: healthy ? 200 : 206,
    headers: { "Cache-Control": "no-store, no-cache" },
  });
}
