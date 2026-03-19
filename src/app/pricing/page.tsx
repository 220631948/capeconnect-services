export const dynamic = "force-dynamic";
import React from "react";
import Link from "next/link";
import { CheckCircle2, Zap, Star, Building2, ChevronRight } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { STRIPE_PRICES } from "@/lib/stripe";

// 💰 Pricing Page — like a menu at a restaurant except the food is BOOKING POWER
// Whimsical: Each tier is a different size Cape Town braai — from one lonely boerewors
//            (free) all the way up to feeding the whole neighbourhood (enterprise)
// Technical: Server component. Reads STRIPE_PRICES const (real Price IDs + Payment Links).
//            Stripe Checkout triggered via /api/checkout POST (auth required)
//            or direct Payment Link (no auth — simpler for first-time users).

const TIERS = [
  {
    key:          "free" as const,
    label:        "Free",
    price:        "R0",
    period:       "/month",
    description:  "Try CapeConnect with zero risk. Perfect for testing the waters.",
    cta:          "Get Started Free",
    href:         "/register",
    highlight:    false,
    paymentLink:  null,
    features: [
      "3 bookings per month",
      "Basic marketplace listing",
      "Customer reviews",
      "WhatsApp link on profile",
      "Works offline (load shedding safe)",
    ],
  },
  {
    key:         "starter" as const,
    label:       "Starter",
    price:       STRIPE_PRICES.starter.amountDisplay,
    period:      "/month",
    description: "For growing providers ready to build a real Cape Town client base.",
    cta:         "Start Growing",
    href:        STRIPE_PRICES.starter.paymentLink,
    highlight:   false,
    paymentLink: STRIPE_PRICES.starter.paymentLink,
    features: [
      "25 bookings per month",
      "Priority marketplace listing",
      "WhatsApp Business integration",
      "Booking calendar",
      "Customer reviews + responses",
      "Works offline (load shedding safe)",
    ],
  },
  {
    key:         "pro" as const,
    label:       "Pro",
    price:       STRIPE_PRICES.pro.amountDisplay,
    period:      "/month",
    description: "Unlimited bookings + analytics for providers who mean business.",
    cta:         "Go Pro",
    href:        STRIPE_PRICES.pro.paymentLink,
    highlight:   true,  // Most popular
    paymentLink: STRIPE_PRICES.pro.paymentLink,
    features: [
      "Unlimited bookings",
      "Analytics dashboard",
      "Verified provider badge ✓",
      "Custom profile URL",
      "Priority customer support",
      "WhatsApp Business integration",
      "Works offline (load shedding safe)",
    ],
  },
  {
    key:         "enterprise" as const,
    label:       "Enterprise",
    price:       STRIPE_PRICES.enterprise.amountDisplay,
    period:      "/month",
    description: "For cleaning companies, plumbing firms, and multi-location operations.",
    cta:         "Scale Up",
    href:        STRIPE_PRICES.enterprise.paymentLink,
    highlight:   false,
    paymentLink: STRIPE_PRICES.enterprise.paymentLink,
    features: [
      "Everything in Pro",
      "Multiple service locations",
      "Team sub-accounts",
      "API access",
      "White-label options",
      "Dedicated account manager",
      "Custom onboarding",
    ],
  },
];

const TIER_ICONS = {
  free:       Zap,
  starter:    ChevronRight,
  pro:        Star,
  enterprise: Building2,
};

export default function PricingPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-white pt-24 pb-20">
        {/* Header */}
        <section className="text-center px-4 mb-16">
          <div className="inline-flex items-center gap-2 rounded-full bg-cc-blue/8 px-4 py-1.5 text-cc-blue text-xs font-semibold mb-6">
            <span className="h-2 w-2 rounded-full bg-cc-green animate-pulse" />
            All plans: 5% platform fee per booking · ZAR pricing · Test mode payments
          </div>
          <h1 className="font-display text-5xl font-black text-cc-blue mb-4">
            Simple, Fair Pricing
          </h1>
          <p className="text-cc-blue/60 text-xl max-w-xl mx-auto">
            We make money when you make money. Start free — upgrade when you&apos;re ready.
          </p>
        </section>

        {/* Pricing grid */}
        <section className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {TIERS.map((tier) => {
              const Icon = TIER_ICONS[tier.key];
              return (
                <div
                  key={tier.key}
                  className={`relative rounded-2xl p-7 flex flex-col border-2 transition-all duration-200 hover:-translate-y-1 ${
                    tier.highlight
                      ? "border-cc-orange bg-cc-blue shadow-xl scale-[1.02]"
                      : "border-cc-blue/10 bg-white shadow-sm hover:shadow-cc"
                  }`}
                >
                  {tier.highlight && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span className="bg-cc-orange text-white text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider">
                        Most Popular
                      </span>
                    </div>
                  )}

                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl mb-4 ${
                    tier.highlight ? "bg-cc-orange/20" : "bg-cc-blue/8"
                  }`}>
                    <Icon className={`h-5 w-5 ${tier.highlight ? "text-cc-orange" : "text-cc-blue"}`} aria-hidden />
                  </div>

                  <h2 className={`font-display font-black text-xl mb-1 ${tier.highlight ? "text-white" : "text-cc-blue"}`}>
                    {tier.label}
                  </h2>
                  <div className="flex items-end gap-1 mb-3">
                    <span className={`font-display text-4xl font-black ${tier.highlight ? "text-cc-orange" : "text-cc-blue"}`}>
                      {tier.price}
                    </span>
                    <span className={`text-sm mb-1 ${tier.highlight ? "text-white/60" : "text-cc-blue/50"}`}>
                      {tier.period}
                    </span>
                  </div>
                  <p className={`text-sm leading-relaxed mb-6 ${tier.highlight ? "text-white/70" : "text-cc-blue/60"}`}>
                    {tier.description}
                  </p>

                  <ul className="space-y-2.5 mb-8 flex-1">
                    {tier.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <CheckCircle2 className={`h-4 w-4 flex-shrink-0 mt-0.5 ${tier.highlight ? "text-cc-orange" : "text-cc-green"}`} aria-hidden />
                        <span className={`text-sm ${tier.highlight ? "text-white/80" : "text-cc-blue/70"}`}>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  {tier.paymentLink ? (
                    <a
                      href={tier.paymentLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`w-full inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-bold transition-all duration-200 active:scale-[0.98] ${
                        tier.highlight
                          ? "bg-cc-orange text-white hover:bg-cc-orange/90"
                          : "bg-cc-blue text-white hover:bg-cc-blue/90"
                      }`}
                    >
                      {tier.cta}
                    </a>
                  ) : (
                    <Button asChild variant={tier.highlight ? "cta" : "default"} className="w-full">
                      <Link href={tier.href}>{tier.cta}</Link>
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* FAQ row */}
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 mt-20">
          <h2 className="font-display text-2xl font-bold text-cc-blue text-center mb-8">
            Frequently Asked Questions
          </h2>
          <dl className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {[
              { q: "What is the 5% platform fee?", a: "On every completed booking we take 5% — the lowest take rate in the Cape Town market. It covers Stripe payment processing, platform maintenance, and dispute resolution." },
              { q: "Can I cancel anytime?", a: "Yes. Cancel your subscription anytime from your dashboard. You keep your listing and existing reviews. Your tier drops to Free at the end of the billing period." },
              { q: "Does it work during load shedding?", a: "Yes. Bookings created offline sync automatically when your internet returns. The device_booking_id system prevents duplicates. Every stage 1–8 is handled." },
              { q: "Are payments in Rands?", a: "Yes — all pricing is in South African Rand (ZAR). No currency conversion. Stripe processes your card in ZAR directly." },
            ].map(({ q, a }) => (
              <div key={q} className="bg-cc-sand/40 rounded-xl p-5">
                <dt className="font-semibold text-cc-blue mb-2">{q}</dt>
                <dd className="text-cc-blue/60 text-sm leading-relaxed">{a}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Test mode badge */}
        <div className="text-center mt-12">
          <span className="inline-flex items-center gap-2 bg-yellow-50 border border-yellow-200 text-yellow-800 text-xs font-semibold px-4 py-2 rounded-full">
            <Zap className="h-3.5 w-3.5" aria-hidden />
            Stripe TEST MODE — no real money charged · All cards use test numbers
          </span>
        </div>
      </main>
      <Footer />
    </>
  );
}
