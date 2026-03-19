import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs";

const nextConfig: NextConfig = {
  images: {
    domains: ["img.clerk.com", "images.clerk.dev"],
  },
  experimental: {
    serverActions: {
      allowedOrigins: ["localhost:3000", "cape-connect-alpha.vercel.app"],
    },
  },
  // Skip static generation for auth-dependent pages during build
  // Clerk requires real keys at runtime, not build time
  output: "standalone",
};

export default withSentryConfig(nextConfig, {
  org:     process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT ?? "capeconnect-services",
  silent:     true,
  telemetry:  false,
  disableLogger: true,
  // Don't fail build when Sentry upload fails (org/DSN not yet configured)
  errorHandler: (err: Error) => {
    console.warn("[sentry] Upload skipped:", err.message);
  },
});
