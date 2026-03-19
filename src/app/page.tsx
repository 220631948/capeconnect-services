export const dynamic = "force-dynamic";
import React from "react";
import Link from "next/link";
import {
  Zap, Star, Shield, Clock, MapPin, MessageCircle,
  ChevronRight, CheckCircle2, Users, TrendingUp, Wrench,
  Lightbulb, Leaf, BookOpen, Home, Dog, UtensilsCrossed,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";

// ─── Service Category Cards ───────────────────────────────────────
const SERVICES = [
  { icon: Wrench,        label: "Plumbing",    href: "/services/plumbing",   colour: "bg-blue-50 text-blue-700" },
  { icon: Lightbulb,     label: "Electrical",  href: "/services/electrical", colour: "bg-yellow-50 text-yellow-700" },
  { icon: Home,          label: "Cleaning",    href: "/services/cleaning",   colour: "bg-green-50 text-green-700" },
  { icon: BookOpen,      label: "Tutoring",    href: "/services/tutoring",   colour: "bg-purple-50 text-purple-700" },
  { icon: Leaf,          label: "Gardening",   href: "/services/gardening",  colour: "bg-emerald-50 text-emerald-700" },
  { icon: Wrench,        label: "Handyman",    href: "/services/handyman",   colour: "bg-orange-50 text-orange-700" },
  { icon: UtensilsCrossed, label: "Food",      href: "/services/food",       colour: "bg-red-50 text-red-700" },
  { icon: Dog,           label: "Pet Care",    href: "/services/pets",       colour: "bg-pink-50 text-pink-700" },
];

// ─── Research-backed stats (verified from NotebookLM 2025–26) ────
const STATS = [
  { value: "74%",  label: "of township businesses use WhatsApp as primary tool" },
  { value: "1.9M", label: "informal businesses in South Africa ready to go digital" },
  { value: "5%",   label: "platform fee — lowest in the Cape Town market" },
  { value: "24/7", label: "offline-first for all load shedding stages 1–8" },
];

// ─── Trust indicators ────────────────────────────────────────────
const TRUST_ITEMS = [
  { icon: Shield,     text: "POPIA compliant — your data stays yours" },
  { icon: Star,       text: "Verified service providers only" },
  { icon: Zap,        text: "Works offline during load shedding" },
  { icon: MessageCircle, text: "WhatsApp-first communication" },
];

// ─── How it works steps ──────────────────────────────────────────
const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Find Your Pro",
    description: "Browse verified local service providers in your Cape Town suburb. Read genuine reviews from neighbours.",
  },
  {
    step: "02",
    title: "Book Instantly",
    description: "Choose your time, confirm the quote. Works offline during load shedding — your booking is safe.",
  },
  {
    step: "03",
    title: "Pay Safely",
    description: "Secure card payment or EFT. Funds released to your provider only after you confirm the job is done.",
  },
  {
    step: "04",
    title: "Rate & Review",
    description: "Leave an honest review. Help your community find the best local talent.",
  },
];

export default function LandingPage() {
  return (
    <>
      <Navbar />
      <main>
        {/* ── HERO ─────────────────────────────────────────────── */}
        <section
          className="relative min-h-screen gradient-hero flex items-center justify-center overflow-hidden"
          aria-labelledby="hero-heading"
        >
          {/* Atmospheric mountain silhouette background */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute bottom-0 left-0 right-0 h-48 opacity-10">
              <svg viewBox="0 0 1440 200" fill="none" className="w-full h-full" aria-hidden>
                <path d="M0 200 L0 120 L200 60 L360 90 L480 20 L600 80 L720 10 L840 70 L960 30 L1080 80 L1200 50 L1440 100 L1440 200 Z" fill="white"/>
              </svg>
            </div>
            {/* Floating dots (township community nodes) */}
            {[...Array(20)].map((_, i) => (
              <div
                key={i}
                className="absolute rounded-full bg-white/5 animate-pulse"
                style={{
                  width: `${Math.random() * 200 + 50}px`,
                  height: `${Math.random() * 200 + 50}px`,
                  top: `${Math.random() * 80}%`,
                  left: `${Math.random() * 90}%`,
                  animationDelay: `${Math.random() * 4}s`,
                  animationDuration: `${3 + Math.random() * 4}s`,
                }}
                aria-hidden
              />
            ))}
          </div>

          <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center pt-24 pb-16">
            {/* Trust badge */}
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-4 py-1.5 text-white/80 text-xs font-semibold mb-8 animate-fade-up">
              <span className="h-2 w-2 rounded-full bg-cc-green animate-pulse" aria-hidden />
              Cape Town&apos;s first township-first service marketplace
            </div>

            <h1
              id="hero-heading"
              className="font-display text-5xl sm:text-6xl md:text-7xl font-black text-white text-balance leading-[1.05] mb-6 animate-fade-up [animation-delay:100ms]"
            >
              Local Pros.
              <br />
              <span className="text-cc-orange">Trusted Work.</span>
              <br />
              Cape Town.
            </h1>

            <p className="text-white/75 text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed mb-10 animate-fade-up [animation-delay:200ms]">
              Connect with verified plumbers, electricians, tutors, and 50+ other
              service types across Cape Town. Works even during Stage 8 load shedding.
              Because life doesn&apos;t stop for Eskom.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-up [animation-delay:300ms]">
              <Button asChild variant="cta" size="xl">
                <Link href="/register">
                  Find a Service Pro Free
                  <ChevronRight className="h-5 w-5" aria-hidden />
                </Link>
              </Button>
              <Button asChild variant="secondary" size="xl" className="bg-white/10 border-white/30 text-white hover:bg-white/20">
                <Link href="/register?type=provider">
                  List Your Services
                </Link>
              </Button>
            </div>

            {/* WhatsApp nudge */}
            <p className="text-white/50 text-sm mt-6 animate-fade-up [animation-delay:400ms]">
              Prefer WhatsApp?{" "}
              <a
                href="https://wa.me/27600000000?text=Hi%20CapeConnect%21"
                target="_blank"
                rel="noopener noreferrer"
                className="text-cc-orange font-semibold hover:underline"
              >
                Chat with us ↗
              </a>
            </p>
          </div>
        </section>

        {/* ── STATS BAR ────────────────────────────────────────── */}
        <section
          className="bg-cc-sand py-12"
          aria-label="Platform statistics"
        >
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <dl className="grid grid-cols-2 lg:grid-cols-4 gap-8">
              {STATS.map(({ value, label }) => (
                <div key={value} className="text-center">
                  <dt className="font-display text-4xl font-black text-cc-blue mb-2">{value}</dt>
                  <dd className="text-cc-blue/60 text-sm leading-snug">{label}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ── SERVICE CATEGORIES ───────────────────────────────── */}
        <section
          className="py-20 bg-white"
          aria-labelledby="services-heading"
        >
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2
                id="services-heading"
                className="font-display text-4xl font-black text-cc-blue mb-4"
              >
                Every Service You Need
              </h2>
              <p className="text-cc-blue/60 text-lg max-w-xl mx-auto">
                From the Waterfront to the Cape Flats — trusted local pros in your suburb.
              </p>
            </div>

            <ul
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"
              role="list"
              aria-label="Service categories"
            >
              {SERVICES.map(({ icon: Icon, label, href, colour }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="group flex flex-col items-center gap-3 rounded-2xl border-2 border-transparent bg-cc-sand/40 p-6 text-center hover:border-cc-orange hover:shadow-cc hover:-translate-y-1 transition-all duration-200"
                  >
                    <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${colour} group-hover:scale-110 transition-transform`}>
                      <Icon className="h-6 w-6" aria-hidden />
                    </span>
                    <span className="font-semibold text-cc-blue text-sm">{label}</span>
                  </Link>
                </li>
              ))}
            </ul>

            <div className="text-center mt-10">
              <Button asChild variant="outline" size="lg">
                <Link href="/services">Browse All 50+ Service Types</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* ── HOW IT WORKS ─────────────────────────────────────── */}
        <section
          className="py-20 bg-cc-blue"
          aria-labelledby="how-heading"
        >
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2
                id="how-heading"
                className="font-display text-4xl font-black text-white mb-4"
              >
                Simple as a WhatsApp Message
              </h2>
              <p className="text-white/60 text-lg max-w-xl mx-auto">
                We built CapeConnect for how Cape Town actually works — mobile-first,
                WhatsApp-native, cash-friendly.
              </p>
            </div>

            <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {HOW_IT_WORKS.map(({ step, title, description }) => (
                <li key={step} className="relative">
                  <div className="flex flex-col gap-4">
                    <span
                      className="font-display text-6xl font-black text-cc-orange/30 leading-none"
                      aria-hidden
                    >
                      {step}
                    </span>
                    <h3 className="font-display font-bold text-xl text-white -mt-2">{title}</h3>
                    <p className="text-white/60 text-sm leading-relaxed">{description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ── TRUST SIGNALS ────────────────────────────────────── */}
        <section
          className="py-16 bg-cc-sand/30 border-y border-cc-blue/10"
          aria-labelledby="trust-heading"
        >
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <h2
              id="trust-heading"
              className="text-center font-display text-2xl font-bold text-cc-blue mb-10"
            >
              Built for Cape Town&apos;s Real Challenges
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" role="list">
              {TRUST_ITEMS.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-start gap-3 bg-white rounded-xl p-5 shadow-sm border border-cc-blue/8">
                  <CheckCircle2 className="h-5 w-5 text-cc-green flex-shrink-0 mt-0.5" aria-hidden />
                  <span className="text-cc-blue text-sm font-medium leading-snug">{text}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── PROVIDER CTA ─────────────────────────────────────── */}
        <section
          className="py-24 bg-white"
          aria-labelledby="provider-cta-heading"
        >
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl gradient-hero p-12 md:p-16 text-center relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-cc-orange/20 to-transparent pointer-events-none" aria-hidden />
              <div className="relative z-10">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-4 py-1.5 text-white/80 text-xs font-semibold mb-6">
                  <Users className="h-3.5 w-3.5 text-cc-orange" aria-hidden />
                  Free to list — no monthly fee until you&apos;re earning
                </div>
                <h2
                  id="provider-cta-heading"
                  className="font-display text-4xl md:text-5xl font-black text-white mb-4 text-balance"
                >
                  You Have the Skills.
                  <br />
                  <span className="text-cc-orange">We Have the Customers.</span>
                </h2>
                <p className="text-white/70 text-lg max-w-xl mx-auto mb-8 leading-relaxed">
                  Join 1,900+ Cape Town service providers already on the platform.
                  Start free, upgrade when you&apos;re ready. We take only 5% per booking.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button asChild variant="cta" size="xl">
                    <Link href="/register?type=provider">
                      List Your Services Free
                      <TrendingUp className="h-5 w-5" aria-hidden />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="secondary"
                    size="xl"
                    className="bg-white/10 border-white/30 text-white hover:bg-white/20"
                  >
                    <Link href="/pricing">View Pricing Plans</Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
