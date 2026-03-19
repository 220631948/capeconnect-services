import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NODE_ENV ?? "development",
  tracesSampleRate: 0.05,
  // POPIA: strip personal data from all error payloads before sending
  beforeSend(event: Sentry.ErrorEvent) {
    if (event.user) {
      event.user = { id: event.user.id };
    }
    return event;
  },
});
