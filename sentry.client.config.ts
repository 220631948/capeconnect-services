import * as Sentry from "@sentry/nextjs";

// Client-side Sentry init — runs in the browser
// DSN injected at build time via NEXT_PUBLIC_SENTRY_DSN
// POPIA: strip user PII before transmission
Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1,
  replaysOnErrorSampleRate: 0.5,
  replaysSessionSampleRate: 0.01,
  beforeSend(event: Sentry.ErrorEvent) {
    if (event.user) event.user = { id: event.user.id };
    return event;
  },
  integrations: [],
});
