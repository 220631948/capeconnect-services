import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createClient } from "@/lib/supabase/server";
import { calculatePlatformFee } from "@/types/database";
import type { TenantRow, ProviderRow, ClientRow } from "@/types/database";
import { z } from "zod";

// 🏗️ The Booking Route — where the magic happens, like a taxi rank at 6am
// Technical: Clerk JWT → org_id extraction → Supabase RLS enforcement
// Idempotency via device_booking_id (client-generated, for offline-first resilience)
// All monetary values in ZAR cents to prevent float catastrophe

const CreateBookingSchema = z.object({
  device_booking_id: z.string().uuid("device_booking_id must be a valid UUID"),
  provider_id:       z.string().uuid(),
  service_category:  z.enum([
    "plumbing","electrical","cleaning","tutoring",
    "gardening","handyman","food","pet_care","other"
  ]),
  description:       z.string().min(10).max(500),
  scheduled_at:      z.string().datetime(),
  duration_minutes:  z.number().int().min(30).max(480),
  amount_cents:      z.number().int().min(5000).max(1000000), // R50 min, R10k max
  notes:             z.string().max(1000).optional(),
});

export async function POST(req: NextRequest) {
  try {
    // ── 1. Authenticate via Clerk ──────────────────────────────
    const { userId, orgId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorised — sign in required" }, { status: 401 });
    }
    if (!orgId) {
      return NextResponse.json(
        { error: "No organisation selected — join or create a workspace" },
        { status: 403 }
      );
    }

    // ── 2. Validate request body ───────────────────────────────
    let body: unknown;
    try { body = await req.json(); }
    catch { return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 }); }

    const parsed = CreateBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 422 }
      );
    }
    const data = parsed.data;

    // ── 3. Get Supabase client + resolve tenant ────────────────
    const supabase = await createClient();

    // Use explicit TenantRow cast — Database generic removed to prevent never-type bug
    const { data: tenant, error: tenantErr } = await supabase
      .from("tenants")
      .select("id, org_id, is_active, subscription_tier")
      .eq("org_id", orgId)
      .single() as { data: Pick<TenantRow, "id" | "org_id" | "is_active" | "subscription_tier"> | null; error: Error | null };

    if (tenantErr || !tenant) {
      return NextResponse.json(
        { error: "Tenant not found for this organisation" },
        { status: 404 }
      );
    }
    if (!tenant.is_active) {
      return NextResponse.json(
        { error: "Your workspace is currently inactive — please contact support" },
        { status: 403 }
      );
    }

    // ── 4. Verify provider belongs to this tenant ──────────────
    const { data: provider, error: providerErr } = await supabase
      .from("providers")
      .select("id, tenant_id, is_available, hourly_rate_cents, deleted_at")
      .eq("id", data.provider_id)
      .eq("tenant_id", tenant.id)
      .single() as { data: Pick<ProviderRow, "id" | "tenant_id" | "is_available" | "hourly_rate_cents" | "deleted_at"> | null; error: Error | null };

    if (providerErr || !provider) {
      return NextResponse.json({ error: "Provider not found" }, { status: 404 });
    }
    if (!provider.is_available || provider.deleted_at) {
      return NextResponse.json(
        { error: "This provider is not currently accepting bookings" },
        { status: 409 }
      );
    }

    // ── 5. Resolve client profile ──────────────────────────────
    const { data: client } = await supabase
      .from("clients")
      .select("id")
      .eq("user_id", userId)
      .eq("tenant_id", tenant.id)
      .single() as { data: Pick<ClientRow, "id"> | null; error: Error | null };

    if (!client) {
      return NextResponse.json(
        { error: "Client profile not found — please complete your profile first" },
        { status: 404 }
      );
    }

    // ── 6. Calculate fees ──────────────────────────────────────
    const platform_fee_cents = calculatePlatformFee(data.amount_cents);
    const total_cents        = data.amount_cents + platform_fee_cents;

    // ── 7. Upsert booking (idempotent via device_booking_id) ───
    const { data: booking, error: bookingErr } = await supabase
      .from("bookings")
      .upsert(
        {
          device_booking_id:  data.device_booking_id,
          tenant_id:          tenant.id,
          provider_id:        data.provider_id,
          client_id:          client.id,
          service_category:   data.service_category,
          description:        data.description,
          scheduled_at:       data.scheduled_at,
          duration_minutes:   data.duration_minutes,
          amount_cents:       data.amount_cents,
          platform_fee_cents,
          total_cents,
          status:             "pending",
          notes:              data.notes ?? null,
        },
        {
          onConflict: "device_booking_id",
          ignoreDuplicates: false,
        }
      )
      .select()
      .single();

    if (bookingErr) {
      console.error("[bookings/POST] Supabase error:", bookingErr);
      return NextResponse.json(
        { error: "Failed to create booking — please try again" },
        { status: 500 }
      );
    }

    return NextResponse.json({ booking }, { status: 201 });

  } catch (err) {
    console.error("[bookings/POST] Unexpected error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const { userId, orgId } = await auth();
    if (!userId || !orgId) {
      return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    }

    const url = new URL(req.url);
    const status = url.searchParams.get("status");
    const limit  = Math.min(parseInt(url.searchParams.get("limit") ?? "20", 10), 100);
    const offset = parseInt(url.searchParams.get("offset") ?? "0", 10);

    const supabase = await createClient();

    const { data: tenant } = await supabase
      .from("tenants")
      .select("id")
      .eq("org_id", orgId)
      .single() as { data: Pick<TenantRow, "id"> | null; error: Error | null };

    if (!tenant) {
      return NextResponse.json({ error: "Tenant not found" }, { status: 404 });
    }

    let query = supabase
      .from("bookings")
      .select("*, providers(display_name, category, suburb), clients(full_name)")
      .eq("tenant_id", tenant.id)
      .order("scheduled_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (status) query = query.eq("status", status);

    const { data: bookings, error } = await query;

    if (error) {
      console.error("[bookings/GET] Supabase error:", error);
      return NextResponse.json({ error: "Failed to fetch bookings" }, { status: 500 });
    }

    return NextResponse.json({ bookings, limit, offset });

  } catch (err) {
    console.error("[bookings/GET] Unexpected error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
