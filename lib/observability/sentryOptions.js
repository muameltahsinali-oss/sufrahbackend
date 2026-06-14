/**
 * Shared Sentry configuration for Tawlah frontend.
 * Active only when NEXT_PUBLIC_SENTRY_DSN is set.
 */

export function isSentryEnabled() {
  return Boolean(process.env.NEXT_PUBLIC_SENTRY_DSN);
}

export function getSentryEnvironment() {
  return process.env.NEXT_PUBLIC_APP_ENV || process.env.NODE_ENV || "development";
}

export function getSentryRelease() {
  return process.env.NEXT_PUBLIC_SENTRY_RELEASE || process.env.VERCEL_GIT_COMMIT_SHA || undefined;
}

export function getBaseSentryOptions() {
  return {
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
    enabled: isSentryEnabled(),
    environment: getSentryEnvironment(),
    release: getSentryRelease(),
    tracesSampleRate: Number(process.env.SENTRY_TRACES_SAMPLE_RATE ?? 0.1),
    sendDefaultPii: false,
  };
}
