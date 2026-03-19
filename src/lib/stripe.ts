import Stripe from "stripe";

// ⚠️ STRIPE TEST MODE — SACRED RULE — NEVER replace with live keys
// livemode: false enforced. All products created 2026-03-19 in test mode.
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-02-24.acacia",
});

// ── Verified Stripe Test Product & Price IDs ──────────────────────
// Created: 2026-03-19 | livemode: false | Currency: ZAR
export const STRIPE_PRICES = {
  starter: {
    productId:     "prod_UB0ghqODJx1RNy",
    priceId:       "price_1TCefe0VK7EtmF2VFWKAytAm",
    paymentLink:   "https://buy.stripe.com/test_6oU4gr0Sl0kV4wE5ZY3Nm00",
    amountCents:   9900,   // R99.00
    amountDisplay: "R99",
    bookingLimit:  25,
    label:         "Starter",
  },
  pro: {
    productId:     "prod_UB0hNf4zby5cOE",
    priceId:       "price_1TCefn0VK7EtmF2V6adniFet",
    paymentLink:   "https://buy.stripe.com/test_28EaEPdF72t3bZ6gEC3Nm01",
    amountCents:   29900,  // R299.00
    amountDisplay: "R299",
    bookingLimit:  null,   // unlimited
    label:         "Pro",
  },
  enterprise: {
    productId:     "prod_UB0hxxR7VhuEle",
    priceId:       "price_1TCefx0VK7EtmF2VZrHi1g2G",
    paymentLink:   "https://buy.stripe.com/test_eVqaEP6cFc3D8MU9ca3Nm02",
    amountCents:   99900,  // R999.00
    amountDisplay: "R999",
    bookingLimit:  null,   // unlimited + multi-location
    label:         "Enterprise",
  },
} as const;

export type StripeTier = keyof typeof STRIPE_PRICES;

// Map Stripe Price ID → subscription tier (for webhook routing)
export const PRICE_ID_TO_TIER: Record<string, string> = {
  "price_1TCefe0VK7EtmF2VFWKAytAm": "starter",
  "price_1TCefn0VK7EtmF2V6adniFet": "pro",
  "price_1TCefx0VK7EtmF2VZrHi1g2G": "enterprise",
};
