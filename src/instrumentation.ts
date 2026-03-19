// Sentry instrumentation — runs at Edge runtime startup
// DSN injected via NEXT_PUBLIC_SENTRY_DSN env var (set in Vercel dashboard)
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("./instrumentation.node");
  }
  if (process.env.NEXT_RUNTIME === "edge") {
    await import("./instrumentation.edge");
  }
}
