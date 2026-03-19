import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NODE_ENV ?? "development",
  tracesSampleRate: process.env.NODE_ENV === "production" ? 0.1 : 1.0,
  // Never capture PII — POPIA compliance
  beforeSend(event) {
    // Strip any personal data from error payloads
    if (event.user) {
      event.user = { id: event.user.id }; // keep only ID, drop email/name
    }
    return event;
  },
  integrations: [],
});
