// Mark as dynamic so Clerk doesn't attempt static prerender with placeholder keys
export const dynamic = "force-dynamic";

import Link from "next/link";
import { Mountain } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen gradient-hero flex items-center justify-center px-4">
      <div className="text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white/10 mx-auto mb-6">
          <Mountain className="h-10 w-10 text-cc-orange" aria-hidden />
        </div>
        <h1 className="font-display text-6xl font-black text-white mb-4">404</h1>
        <p className="text-white/70 text-xl mb-8">
          This page got lost somewhere between Table Mountain and the Cape Flats.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 bg-cc-orange text-white font-bold px-8 py-3 rounded-xl hover:bg-cc-orange/90 transition-colors"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
