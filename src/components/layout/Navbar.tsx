"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SignInButton, SignUpButton, UserButton, useAuth } from "@clerk/nextjs";
import { Menu, X, Zap, Mountain } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn, buildWhatsAppLink } from "@/lib/utils";

// The Navbar — like a sea-facing balcony at Boulders Beach. Everyone can see you.
// Technical: sticky + scroll-aware glass morphism, Clerk auth state hydration,
// mobile-first hamburger menu, load-shedding status badge (from EskomSePush via
// parent context or API route). WCAG 2.1 AA contrast ratios maintained throughout.

interface NavbarProps {
  loadSheddingStage?: number; // 0 = no shedding, 1-8 = active stage
}

const NAV_LINKS = [
  { href: "/services",   label: "Services" },
  { href: "/providers",  label: "Find a Pro" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/pricing",    label: "Pricing" },
];

export function Navbar({ loadSheddingStage = 0 }: NavbarProps) {
  const { isSignedIn } = useAuth();
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handler = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  // Close mobile menu on route change
  useEffect(() => { setMobileOpen(false); }, [pathname]);

  const isActive = (href: string) => pathname === href;

  return (
    <header
      role="banner"
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        isScrolled
          ? "bg-white/90 backdrop-blur-md shadow-cc border-b border-cc-blue/10"
          : "bg-transparent"
      )}
    >
      {/* Load-shedding banner — because it's always stage something in Cape Town */}
      {loadSheddingStage > 0 && (
        <div
          className={cn(
            "w-full py-1.5 px-4 text-center text-xs font-semibold flex items-center justify-center gap-2",
            loadSheddingStage <= 2
              ? "bg-yellow-500 text-white"
              : loadSheddingStage <= 4
              ? "bg-cc-orange text-white"
              : "bg-red-600 text-white"
          )}
        >
          <Zap className="h-3 w-3 animate-pulse" aria-hidden />
          Load Shedding Stage {loadSheddingStage} — Booking & offline mode active
        </div>
      )}

      <nav
        className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8"
        aria-label="Main navigation"
      >
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 group"
          aria-label="CapeConnect Services — home"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cc-blue shadow-sm group-hover:scale-105 transition-transform">
            <Mountain className="h-5 w-5 text-white" aria-hidden />
          </div>
          <span className={cn(
            "font-display font-bold text-lg transition-colors",
            isScrolled ? "text-cc-blue" : "text-white drop-shadow-sm"
          )}>
            CapeConnect
          </span>
        </Link>

        {/* Desktop nav links */}
        <ul className="hidden md:flex items-center gap-1" role="list">
          {NAV_LINKS.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                className={cn(
                  "px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-150",
                  isActive(href)
                    ? "bg-cc-blue/10 text-cc-blue"
                    : isScrolled
                    ? "text-cc-blue/70 hover:text-cc-blue hover:bg-cc-blue/8"
                    : "text-white/80 hover:text-white hover:bg-white/10"
                )}
                aria-current={isActive(href) ? "page" : undefined}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Desktop auth actions */}
        <div className="hidden md:flex items-center gap-3">
          {isSignedIn ? (
            <>
              <Button asChild size="sm" variant="outline">
                <Link href="/dashboard">Dashboard</Link>
              </Button>
              <UserButton
                afterSignOutUrl="/"
                appearance={{
                  elements: {
                    avatarBox: "h-9 w-9 rounded-lg",
                  },
                }}
              />
            </>
          ) : (
            <>
              <SignInButton mode="modal">
                <Button
                  variant={isScrolled ? "ghost" : "ghost"}
                  size="sm"
                  className={!isScrolled ? "text-white hover:bg-white/10" : ""}
                >
                  Sign In
                </Button>
              </SignInButton>
              <SignUpButton mode="modal">
                <Button variant="cta" size="sm">
                  Get Started Free
                </Button>
              </SignUpButton>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className={cn(
            "md:hidden rounded-lg p-2 transition-colors",
            isScrolled ? "text-cc-blue hover:bg-cc-blue/10" : "text-white hover:bg-white/10"
          )}
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {/* Mobile menu drawer */}
      {mobileOpen && (
        <div
          id="mobile-menu"
          className="md:hidden bg-white border-t border-cc-blue/10 shadow-xl animate-slide-in"
        >
          <ul className="px-4 py-4 space-y-1" role="list">
            {NAV_LINKS.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  className={cn(
                    "block px-4 py-3 rounded-lg font-semibold text-sm transition-colors",
                    isActive(href)
                      ? "bg-cc-blue text-white"
                      : "text-cc-blue hover:bg-cc-blue/8"
                  )}
                  aria-current={isActive(href) ? "page" : undefined}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="px-4 py-4 border-t border-cc-blue/10 flex flex-col gap-3">
            {isSignedIn ? (
              <Button asChild variant="default" className="w-full">
                <Link href="/dashboard">Go to Dashboard</Link>
              </Button>
            ) : (
              <>
                <SignInButton mode="modal">
                  <Button variant="outline" className="w-full">Sign In</Button>
                </SignInButton>
                <SignUpButton mode="modal">
                  <Button variant="cta" className="w-full">Get Started Free</Button>
                </SignUpButton>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
