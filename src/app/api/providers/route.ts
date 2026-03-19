import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createReadonlyClient } from "@/lib/supabase/server";
import { z } from "zod";

// 🔍 Providers API — the Cape Town yellow pages, but make it vercel edge
// Public GET (no auth needed for browsing) + authenticated listing for tenants

const ProviderSearchSchema = z.object({
  category: z.enum([
    "plumbing","electrical","cleaning","tutoring",
    "gardening","handyman","food","pet_care","other"
  ]).optional(),
  suburb:    z.string().max(100).optional(),
  limit:     z.coerce.number().int().min(1).max(50).default(12),
  offset:    z.coerce.number().int().min(0).default(0),
  available: z.coerce.boolean().optional(),
});

export async function GET(req: NextRequest) {
  const url    = new URL(req.url);
  const params = Object.fromEntries(url.searchParams.entries());

  const parsed = ProviderSearchSchema.safeParse(params);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid search parameters", details: parsed.error.flatten() },
      { status: 422 }
    );
  }

  const { category, suburb, limit, offset, available } = parsed.data;

  try {
    // Read-only client for public provider browsing
    const supabase = await createReadonlyClient();

    let query = supabase
      .from("providers")
      .select(
        "id, display_name, bio, category, hourly_rate_cents, is_available, " +
        "is_verified, suburb, city, whatsapp_number, rating_avg, total_reviews, avatar_url"
      )
      .is("deleted_at", null)   // POPIA soft-delete filter
      .order("rating_avg", { ascending: false })
      .order("is_verified",  { ascending: false })
      .range(offset, offset + limit - 1);

    if (category)  query = query.eq("category", category);
    if (suburb)    query = query.ilike("suburb", `%${suburb}%`);
    if (available !== undefined) query = query.eq("is_available", available);

    const { data: providers, error, count } = await query;

    if (error) {
      console.error("[providers/GET] Supabase error:", error);
      return NextResponse.json({ error: "Failed to fetch providers" }, { status: 500 });
    }

    return NextResponse.json(
      { providers: providers ?? [], total: count, limit, offset },
      {
        headers: {
          // 2-minute edge cache — fresh enough for availability, cheap enough for data budgets
          "Cache-Control": "public, s-maxage=120, stale-while-revalidate=300",
        },
      }
    );
  } catch (err) {
    console.error("[providers/GET] Unexpected:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
