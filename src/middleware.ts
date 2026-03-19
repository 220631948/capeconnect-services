import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";
import type { NextRequest } from "next/server";

// 🚦 Edge Middleware — the bouncer at the door of Table Mountain VIP section
// Technical: Clerk JWT validation → org_id custom claim → Supabase session refresh
// Auth decisions ALWAYS use getUser() (server-authoritative), never getSession() (client-trust)

const isPublicRoute = createRouteMatcher([
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/services(.*)",
  "/providers(.*)",
  "/pricing",
  "/about",
  "/how-it-works",
  "/blog(.*)",
  "/api/providers(.*)",     // Public provider listing
  "/api/webhooks/(.*)",     // Stripe webhooks bypass auth
]);

const isDashboardRoute = createRouteMatcher(["/dashboard(.*)"]);

export default clerkMiddleware(async (auth, req: NextRequest) => {
  // ── 1. Refresh Supabase session (keeps cookies in sync) ───────
  const supabaseResponse = await updateSession(req);

  // ── 2. Protect non-public routes ─────────────────────────────
  if (!isPublicRoute(req)) {
    const { userId } = await auth();
    if (!userId) {
      const signInUrl = new URL("/sign-in", req.url);
      signInUrl.searchParams.set("redirect_url", req.url);
      return NextResponse.redirect(signInUrl);
    }
  }

  // ── 3. Dashboard: require org selection ───────────────────────
  if (isDashboardRoute(req)) {
    const { orgId } = await auth();
    if (!orgId) {
      // Redirect to org selection if user has no active org
      const orgUrl = new URL("/dashboard/select-org", req.url);
      if (!req.nextUrl.pathname.includes("select-org")) {
        return NextResponse.redirect(orgUrl);
      }
    }
  }

  // ── 4. Security headers (free hardening with every request) ──
  supabaseResponse.headers.set("X-Content-Type-Options", "nosniff");
  supabaseResponse.headers.set("X-Frame-Options", "DENY");
  supabaseResponse.headers.set("X-XSS-Protection", "1; mode=block");
  supabaseResponse.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  supabaseResponse.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(self)"
  );

  return supabaseResponse;
});

export const config = {
  matcher: [
    // Skip Next.js internals and static files
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
