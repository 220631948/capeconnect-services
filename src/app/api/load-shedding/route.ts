import { NextResponse } from "next/server";

// ⚡ EskomSePush Load Shedding Route
// Returns current Cape Town load-shedding stage (0 = none, 1-8 = active)
// Cached at Vercel Edge for 5 minutes — cheap on data, resilient to API downtime
// POPIA: no personal data involved — purely public grid status

export const runtime = "edge";

interface EskomStatus {
  status: { capetown: { name: string; stage: string; stage_updated: string } };
}

export async function GET() {
  try {
    const apiKey = process.env.ESKOMSEPUSH_API_KEY;

    if (!apiKey) {
      // Graceful degradation: return Stage 0 if API key not configured
      return NextResponse.json(
        { stage: 0, source: "fallback", note: "EskomSePush API key not configured" },
        {
          headers: {
            "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
          },
        }
      );
    }

    const res = await fetch("https://developer.sepush.co.za/business/2.0/status", {
      headers: { token: apiKey },
      next:    { revalidate: 300 }, // 5-minute edge cache
    });

    if (!res.ok) {
      throw new Error(`EskomSePush API returned ${res.status}`);
    }

    const data: EskomStatus = await res.json();
    const stageStr = data?.status?.capetown?.stage ?? "0";
    const stage    = parseInt(stageStr.replace(/\D/g, ""), 10) || 0;

    return NextResponse.json(
      {
        stage,
        name:    data?.status?.capetown?.name,
        updated: data?.status?.capetown?.stage_updated,
        source:  "eskomsepush",
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        },
      }
    );
  } catch (err) {
    console.error("[load-shedding] API error:", err);
    // Graceful degradation — never crash the app over a power API
    return NextResponse.json(
      { stage: 0, source: "error", error: "Could not fetch load-shedding status" },
      {
        status: 200, // intentional 200 — caller treats 0 as "unknown/ok"
        headers: { "Cache-Control": "public, s-maxage=60" },
      }
    );
  }
}
