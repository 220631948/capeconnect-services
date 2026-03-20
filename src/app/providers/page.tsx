export const dynamic = "force-dynamic";
import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Star, MapPin, MessageCircle, CheckCircle2, Wrench, Zap, Home, BookOpen, Leaf, UtensilsCrossed } from "lucide-react";
import { createReadonlyClient } from "@/lib/supabase/server";
import type { ProviderRow } from "@/types/supabase";

// Category display config
const CATEGORY_CONFIG = {
  plumbing:    { icon: Wrench,          label: "Plumbing",    bg: "bg-blue-50",   text: "text-blue-700" },
  electrical:  { icon: Zap,            label: "Electrical",  bg: "bg-yellow-50", text: "text-yellow-700" },
  cleaning:    { icon: Home,            label: "Cleaning",    bg: "bg-green-50",  text: "text-green-700" },
  tutoring:    { icon: BookOpen,        label: "Tutoring",    bg: "bg-purple-50", text: "text-purple-700" },
  gardening:   { icon: Leaf,            label: "Gardening",   bg: "bg-emerald-50",text: "text-emerald-700" },
  handyman:    { icon: Wrench,          label: "Handyman",    bg: "bg-orange-50", text: "text-orange-700" },
  food:        { icon: UtensilsCrossed, label: "Food",        bg: "bg-red-50",    text: "text-red-700" },
  pet_care:    { icon: Home,            label: "Pet Care",    bg: "bg-pink-50",   text: "text-pink-700" },
  other:       { icon: Wrench,          label: "Other",       bg: "bg-gray-50",   text: "text-gray-700" },
} as const;

export default async function ProvidersPage() {
  const supabase = await createReadonlyClient();
  const { data: providers, error } = await supabase
    .from("providers")
    .select("*")
    .is("deleted_at", null)
    .eq("is_available", true)
    .order("rating_avg", { ascending: false })
    .limit(24);

  const providerList = (providers ?? []) as ProviderRow[];

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gray-50 pt-24 pb-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="font-display text-4xl font-black text-cc-blue mb-3">
              Cape Town Service Pros
            </h1>
            <p className="text-cc-blue/60 text-lg max-w-xl mx-auto">
              {providerList.length > 0
                ? `${providerList.length} verified local providers ready to help`
                : "Connecting Cape Town's best service providers"}
            </p>
          </div>

          {/* Provider Grid */}
          {providerList.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-6xl mb-4">🏔️</div>
              <p className="text-cc-blue/60 text-lg">
                Providers loading... <br />
                <span className="text-sm">If this persists, seed data may not be visible yet.</span>
              </p>
            </div>
          ) : (
            <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" role="list">
              {providerList.map((provider) => {
                const catConfig = CATEGORY_CONFIG[provider.category] ?? CATEGORY_CONFIG.other;
                const Icon = catConfig.icon;
                const rateRands = (provider.hourly_rate_cents / 100).toFixed(0);
                const waLink = provider.whatsapp_number
                  ? `https://wa.me/${provider.whatsapp_number.replace(/\D/g, "")}?text=${encodeURIComponent(`Hi ${provider.display_name}! I found you on CapeConnect.`)}`
                  : null;

                return (
                  <li key={provider.id}>
                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-cc hover:-translate-y-0.5 transition-all duration-200 flex flex-col h-full">
                      {/* Category badge + verified */}
                      <div className="flex items-center justify-between mb-4">
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${catConfig.bg} ${catConfig.text}`}>
                          <Icon className="h-3.5 w-3.5" aria-hidden />
                          {catConfig.label}
                        </span>
                        {provider.is_verified && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-cc-green">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                            Verified
                          </span>
                        )}
                      </div>

                      {/* Name + avatar placeholder */}
                      <div className="flex items-start gap-3 mb-3">
                        <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-cc-blue/8 text-cc-blue font-display font-black text-lg">
                          {provider.display_name.charAt(0)}
                        </div>
                        <div>
                          <h2 className="font-display font-bold text-cc-blue text-lg leading-tight">
                            {provider.display_name}
                          </h2>
                          <div className="flex items-center gap-1 text-xs text-gray-400 mt-0.5">
                            <MapPin className="h-3 w-3" aria-hidden />
                            {provider.suburb}, {provider.city}
                          </div>
                        </div>
                      </div>

                      {/* Bio */}
                      <p className="text-cc-blue/60 text-sm leading-relaxed mb-4 flex-1 line-clamp-3">
                        {provider.bio ?? "Experienced professional in Cape Town."}
                      </p>

                      {/* Rating + rate */}
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-1">
                          {[1,2,3,4,5].map(s => (
                            <Star key={s} className={`h-4 w-4 ${s <= Math.round(provider.rating_avg) ? "fill-yellow-400 text-yellow-400" : "text-gray-200"}`} aria-hidden />
                          ))}
                          <span className="text-xs text-gray-500 ml-1">
                            {provider.rating_avg?.toFixed(1) ?? "New"} ({provider.total_reviews})
                          </span>
                        </div>
                        <span className="font-display font-black text-cc-blue">
                          R{rateRands}<span className="text-xs font-body font-normal text-gray-400">/hr</span>
                        </span>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        <Link
                          href={`/register?type=client&provider=${provider.id}`}
                          className="flex-1 inline-flex items-center justify-center rounded-lg bg-cc-blue text-white text-sm font-semibold py-2.5 hover:bg-cc-blue/90 transition-colors"
                        >
                          Book Now
                        </Link>
                        {waLink && (
                          <a
                            href={waLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`WhatsApp ${provider.display_name}`}
                            className="flex items-center justify-center rounded-lg bg-[#25D366] text-white w-10 hover:bg-[#1ebe5d] transition-colors"
                          >
                            <MessageCircle className="h-4 w-4" aria-hidden />
                          </a>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
