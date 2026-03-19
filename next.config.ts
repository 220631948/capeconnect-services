import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs";

const nextConfig: NextConfig = {
  images: {
    domains: ["img.clerk.com", "images.clerk.dev"],
  },
  experimental: {
    serverActions: { allowedOrigins: ["localhost:3000", "cape-connect-alpha.vercel.app"] },
  },
};

export default withSentryConfig(nextConfig, {
  // Sentry webpack plugin options
  org:     process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT ?? "capeconnect-services",
  // Only upload source maps in CI/production (not local dev)
  silent: true,
  // Disable telemetry to reduce build noise
  telemetry: false,
  // Don't block builds if Sentry upload fails (DSN may not be set yet)
  disableLogger: true,
});
