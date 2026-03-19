import React from "react";
import Link from "next/link";
import { Mountain, Phone, Mail, MapPin, Heart } from "lucide-react";
import { buildWhatsAppLink } from "@/lib/utils";

// The Footer — the warm blanket at the bottom of every page.
// Technical: Server component (no "use client" needed), semantic HTML5 footer,
// POPIA footer notes, WhatsApp CTA using SA phone normaliser, WCAG AA contrast.

const CAPE_TOWN_WHATSAPP = "+27600000000"; // placeholder — override in env
const SUPPORT_MESSAGE = "Hi CapeConnect! I need help with my booking.";

const serviceLinks = [
  { href: "/services/plumbing",    label: "Plumbing" },
  { href: "/services/electrical",  label: "Electrical" },
  { href: "/services/cleaning",    label: "Cleaning" },
  { href: "/services/tutoring",    label: "Tutoring" },
  { href: "/services/gardening",   label: "Gardening" },
  { href: "/services/handyman",    label: "Handyman" },
];

const companyLinks = [
  { href: "/about",       label: "About Us" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/pricing",     label: "Pricing" },
  { href: "/blog",        label: "Blog" },
  { href: "/careers",     label: "Careers" },
];

const legalLinks = [
  { href: "/privacy",  label: "Privacy Policy" },
  { href: "/terms",    label: "Terms of Service" },
  { href: "/popia",    label: "POPIA Compliance" },
  { href: "/cookies",  label: "Cookie Policy" },
];

export function Footer() {
  const waLink = buildWhatsAppLink(CAPE_TOWN_WHATSAPP, SUPPORT_MESSAGE);

  return (
    <footer
      role="contentinfo"
      className="bg-cc-blue text-white"
      aria-label="CapeConnect Services footer"
    >
      {/* Main footer content */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">

          {/* Brand column */}
          <div className="lg:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4 group" aria-label="CapeConnect home">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 group-hover:bg-white/20 transition-colors">
                <Mountain className="h-6 w-6 text-cc-orange" aria-hidden />
              </div>
              <span className="font-display font-bold text-xl text-white">CapeConnect</span>
            </Link>
            <p className="text-white/70 text-sm leading-relaxed mb-6">
              Cape Town&apos;s trusted marketplace for local micro-service providers.
              From the slopes of Table Mountain to the Cape Flats — we connect communities.
            </p>
            {/* Fresh research stats as trust badges */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-cc-sand/80">
                <span className="h-1.5 w-1.5 rounded-full bg-cc-green flex-shrink-0" />
                74% of township businesses run on WhatsApp — so do we
              </div>
              <div className="flex items-center gap-2 text-xs text-cc-sand/80">
                <span className="h-1.5 w-1.5 rounded-full bg-cc-green flex-shrink-0" />
                1.9 million informal businesses in SA — all welcome here
              </div>
              <div className="flex items-center gap-2 text-xs text-cc-sand/80">
                <span className="h-1.5 w-1.5 rounded-full bg-cc-green flex-shrink-0" />
                Offline-first for load shedding stages 1–8
              </div>
            </div>
          </div>

          {/* Services */}
          <div>
            <h3 className="font-display font-semibold text-white mb-4 text-sm uppercase tracking-widest">
              Services
            </h3>
            <ul className="space-y-2.5" role="list">
              {serviceLinks.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-white/60 hover:text-cc-orange text-sm transition-colors duration-150"
                  >
                    {label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/services" className="text-cc-orange text-sm font-semibold hover:text-cc-orange/80 transition-colors">
                  View all services →
                </Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="font-display font-semibold text-white mb-4 text-sm uppercase tracking-widest">
              Company
            </h3>
            <ul className="space-y-2.5" role="list">
              {companyLinks.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-white/60 hover:text-cc-orange text-sm transition-colors duration-150"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-display font-semibold text-white mb-4 text-sm uppercase tracking-widest">
              Get In Touch
            </h3>
            <ul className="space-y-4" role="list">
              <li>
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-white/60 hover:text-white transition-colors group"
                  aria-label="Chat with us on WhatsApp"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#25D366]/20 group-hover:bg-[#25D366]/30 transition-colors flex-shrink-0">
                    <Phone className="h-4 w-4 text-[#25D366]" aria-hidden />
                  </span>
                  <span className="text-sm">WhatsApp Support</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:hello@capeconnect.co.za"
                  className="flex items-center gap-3 text-white/60 hover:text-white transition-colors group"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 group-hover:bg-white/20 transition-colors flex-shrink-0">
                    <Mail className="h-4 w-4 text-cc-orange" aria-hidden />
                  </span>
                  <span className="text-sm">hello@capeconnect.co.za</span>
                </a>
              </li>
              <li>
                <div className="flex items-start gap-3 text-white/60">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 flex-shrink-0 mt-0.5">
                    <MapPin className="h-4 w-4 text-cc-orange" aria-hidden />
                  </span>
                  <span className="text-sm">Cape Town, Western Cape<br />South Africa 🇿🇦</span>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Legal bar */}
      <div className="border-t border-white/10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-white/40 text-xs text-center md:text-left">
              © {new Date().getFullYear()} CapeConnect Services (Pty) Ltd.
              All rights reserved. POPIA compliant. Stripe payments in test mode only.
            </p>
            <ul className="flex flex-wrap items-center gap-4 justify-center" role="list">
              {legalLinks.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-white/40 hover:text-white/70 text-xs transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="text-white/30 text-xs flex items-center gap-1">
              Built with <Heart className="h-3 w-3 text-cc-orange fill-cc-orange" aria-hidden /> in Cape Town
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
