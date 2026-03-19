export const dynamic = "force-dynamic";
import React from "react";
import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  Calendar, TrendingUp, Users, Star, Zap,
  Plus, ArrowRight, CheckCircle2, Clock
} from "lucide-react";
import { createReadonlyClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { centsToRands } from "@/types/database";
import type { TenantRow } from "@/types/database";

// 📊 Dashboard — where Cape Town providers see their business grow
// Server Component: safe to fetch from Supabase directly, no client-side waterfall

export default async function DashboardPage() {
  const { userId, orgId } = await auth();
  if (!userId) redirect("/sign-in");
  if (!orgId)  redirect("/dashboard/select-org");

  const user     = await currentUser();
  const supabase = await createReadonlyClient();

  // ── Fetch tenant ─────────────────────────────────────────────
  const { data: tenant } = await supabase
    .from("tenants")
    .select("id, name, subscription_tier, is_active")
    .eq("org_id", orgId)
    .single() as { data: Pick<TenantRow, "id" | "name" | "subscription_tier" | "is_active"> | null; error: unknown };

  // ── Fetch dashboard stats in parallel ────────────────────────
  const tenantId = tenant?.id ?? "";

  const [bookingsRes, providersRes, revenueRes] = await Promise.all([
    supabase
      .from("bookings")
      .select("id, status, total_cents, scheduled_at", { count: "exact" })
      .eq("tenant_id", tenantId)
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("providers")
      .select("id, display_name, category, rating_avg, is_available", { count: "exact" })
      .eq("tenant_id", tenantId)
      .is("deleted_at", null),
    supabase
      .from("bookings")
      .select("total_cents, platform_fee_cents")
      .eq("tenant_id", tenantId)
      .eq("status", "completed"),
  ]);

  const recentBookings  = bookingsRes.data   ?? [];
  const totalBookings   = bookingsRes.count  ?? 0;
  const providers       = providersRes.data  ?? [];
  const totalProviders  = providersRes.count ?? 0;

  const totalRevenueCents = (revenueRes.data ?? []).reduce(
    (sum, b) => sum + (b.total_cents ?? 0), 0
  );
  const platformFeeCents = (revenueRes.data ?? []).reduce(
    (sum, b) => sum + (b.platform_fee_cents ?? 0), 0
  );

  const firstName = user?.firstName ?? "there";

  const STATS = [
    {
      label:   "Total Bookings",
      value:   totalBookings.toString(),
      icon:    Calendar,
      colour:  "text-cc-blue bg-cc-blue/10",
      href:    "/dashboard/bookings",
    },
    {
      label:   "Active Providers",
      value:   totalProviders.toString(),
      icon:    Users,
      colour:  "text-cc-green bg-cc-green/10",
      href:    "/dashboard/providers",
    },
    {
      label:   "Total Revenue",
      value:   centsToRands(totalRevenueCents),
      icon:    TrendingUp,
      colour:  "text-cc-orange bg-cc-orange/10",
      href:    "/dashboard/analytics",
    },
    {
      label:   "Platform Fees",
      value:   centsToRands(platformFeeCents),
      icon:    Star,
      colour:  "text-purple-600 bg-purple-50",
      href:    "/dashboard/analytics",
    },
  ];

  const STATUS_STYLES: Record<string, string> = {
    pending:     "bg-yellow-100 text-yellow-800",
    confirmed:   "bg-blue-100 text-blue-800",
    in_progress: "bg-cc-orange/10 text-cc-orange",
    completed:   "bg-cc-green/10 text-cc-green",
    cancelled:   "bg-red-100 text-red-700",
    disputed:    "bg-red-200 text-red-900",
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-cc-blue">
              Welcome back, {firstName} 👋
            </h1>
            <p className="text-gray-500 text-sm mt-0.5">
              {tenant?.name ?? "Your Workspace"} ·{" "}
              <span className="capitalize font-medium text-cc-orange">
                {tenant?.subscription_tier ?? "free"} plan
              </span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            {/* Load-shedding status pill — would be live from EskomSePush in production */}
            <div className="hidden sm:flex items-center gap-2 rounded-full bg-cc-green/10 px-3 py-1.5 text-xs font-semibold text-cc-green">
              <span className="h-2 w-2 rounded-full bg-cc-green animate-pulse" />
              Stage 0 — All systems go
            </div>
            <Button asChild variant="cta" size="sm">
              <Link href="/dashboard/bookings/new">
                <Plus className="h-4 w-4" />
                New Booking
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">

        {/* Stats grid */}
        <section aria-label="Key metrics">
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {STATS.map(({ label, value, icon: Icon, colour, href }) => (
              <Link
                key={label}
                href={href}
                className="group bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-cc hover:-translate-y-0.5 transition-all duration-200"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <dt className="text-gray-500 text-xs font-semibold uppercase tracking-wide mb-1">
                      {label}
                    </dt>
                    <dd className="font-display text-3xl font-black text-cc-blue">{value}</dd>
                  </div>
                  <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${colour}`}>
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                </div>
                <div className="mt-4 flex items-center gap-1 text-xs text-gray-400 group-hover:text-cc-orange transition-colors">
                  View details <ArrowRight className="h-3 w-3" />
                </div>
              </Link>
            ))}
          </dl>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Recent Bookings */}
          <section
            className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
            aria-labelledby="recent-bookings-heading"
          >
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
              <h2 id="recent-bookings-heading" className="font-display font-bold text-cc-blue text-lg">
                Recent Bookings
              </h2>
              <Button asChild variant="ghost" size="sm">
                <Link href="/dashboard/bookings">View all</Link>
              </Button>
            </div>
            {recentBookings.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <Calendar className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-400 text-sm">No bookings yet — share your listing to get started!</p>
                <Button asChild variant="cta" size="sm" className="mt-4">
                  <Link href="/dashboard/bookings/new">Create First Booking</Link>
                </Button>
              </div>
            ) : (
              <ul className="divide-y divide-gray-50">
                {recentBookings.map((b) => (
                  <li key={b.id}>
                    <Link
                      href={`/dashboard/bookings/${b.id}`}
                      className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <Clock className="h-4 w-4 text-gray-300 flex-shrink-0" />
                        <div>
                          <p className="text-sm font-medium text-cc-blue">
                            {new Date(b.scheduled_at).toLocaleDateString("en-ZA", {
                              day: "numeric", month: "short", year: "numeric"
                            })}
                          </p>
                          <p className="text-xs text-gray-400">{b.id.slice(0, 8)}…</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-cc-blue text-sm">
                          {centsToRands(b.total_cents)}
                        </span>
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${STATUS_STYLES[b.status] ?? "bg-gray-100 text-gray-700"}`}>
                          {b.status}
                        </span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Providers panel */}
          <section
            className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
            aria-labelledby="providers-heading"
          >
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
              <h2 id="providers-heading" className="font-display font-bold text-cc-blue text-lg">
                Your Pros
              </h2>
              <Button asChild variant="ghost" size="sm">
                <Link href="/dashboard/providers">Manage</Link>
              </Button>
            </div>
            {providers.length === 0 ? (
              <div className="px-6 py-10 text-center">
                <Users className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-400 text-sm">Add your first service provider to start taking bookings.</p>
                <Button asChild variant="outline" size="sm" className="mt-4">
                  <Link href="/dashboard/providers/new">Add Provider</Link>
                </Button>
              </div>
            ) : (
              <ul className="divide-y divide-gray-50">
                {providers.slice(0, 5).map((p) => (
                  <li key={p.id} className="px-5 py-3.5 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-cc-blue">{p.display_name}</p>
                      <p className="text-xs text-gray-400 capitalize">{p.category.replace("_"," ")}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1 text-xs text-yellow-600 font-semibold">
                        <Star className="h-3 w-3 fill-yellow-400" />
                        {p.rating_avg?.toFixed(1) ?? "—"}
                      </div>
                      <span className={`h-2 w-2 rounded-full ${p.is_available ? "bg-cc-green" : "bg-gray-300"}`} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Upgrade nudge for free tier */}
        {tenant?.subscription_tier === "free" && (
          <section className="rounded-2xl bg-cc-blue p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Zap className="h-6 w-6 text-cc-orange flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-display font-bold text-white">Unlock More Bookings</h3>
                <p className="text-white/60 text-sm mt-1">
                  Free plan: 3 bookings/month. Upgrade to Starter (R99/mo) for 25 bookings + priority listing.
                </p>
              </div>
            </div>
            <Button asChild variant="cta" size="sm" className="flex-shrink-0">
              <Link href="/dashboard/billing">Upgrade Plan</Link>
            </Button>
          </section>
        )}

      </main>
    </div>
  );
}
