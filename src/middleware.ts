import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";
import type { NextRequest } from "next/server";

// 🚦 CapeConnect Edge Middleware
// Think of it as the bouncer at Table Mountain's VIP section —
// friendly to guests browsing the view, strict about who gets backstage.
//
// Technical: Clerk JWT validation → org_id presence check → Supabase session refresh
// Auth decisions: ALWAYS getUser() — never getSession() (server-authoritative, POPIA-safe)

const isPublicRoute = createRouteMatcher([
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/services(.*)",
  "/providers(.*)",
  "/pricing(.*)",
  "/about(.*)",
  "/how-it-works(.*)",
  "/blog(.*)",
  // API routes that are public
  "/api/providers(.*)",
  "/api/webhooks/(.*)",
  "/api/load-shedding(.*)",
  "/api/seed(.*)",
  "/api/auth-check(.*)",   // ← diagnostic route always public
]);

const isDashboardRoute = createRouteMatcher(["/dashboard(.*)"]);

export default clerkMiddleware(async (auth, req: NextRequest) => {
  // 1. Refresh Supabase session cookies (keeps auth tokens in sync)
  const supabaseResponse = await updateSession(req);

  // 2. Allow public routes through without auth check
  if (isPublicRoute(req)) {
    // Add security headers to ALL responses (public + private)
    supabaseResponse.headers.set("X-Content-Type-Options", "nosniff");
    supabaseResponse.headers.set("X-Frame-Options", "DENY");
    supabaseResponse.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    return supabaseResponse;
  }

  // 3. Protected route: require authentication
  const { userId, redirectToSignIn } = await auth();

  if (!userId) {
    // Redirect to sign-in with return URL preserved
    // Clerk handles this gracefully — no infinite loops
    return redirectToSignIn({ returnBackUrl: req.url });
  }

  // 4. Dashboard: require org selection
  // If user is signed in but has no org, send to org selection
  if (isDashboardRoute(req)) {
    const { orgId } = await auth();
    const selectOrgPath = "/dashboard/select-org";

    if (!orgId && !req.nextUrl.pathname.includes("select-org")) {
      const selectOrgUrl = new URL(selectOrgPath, req.url);
      return NextResponse.redirect(selectOrgUrl);
    }
  }

  // 5. Security headers on all responses
  supabaseResponse.headers.set("X-Content-Type-Options", "nosniff");
  supabaseResponse.headers.set("X-Frame-Options", "DENY");
  supabaseResponse.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  supabaseResponse.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(self)");

  return supabaseResponse;
});

export const config = {
  matcher: [
    // Run on all routes EXCEPT Next.js internals and static files
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
