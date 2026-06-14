import * as Sentry from "@sentry/nextjs";
import { getBaseSentryOptions } from "./lib/observability/sentryOptions";

const base = getBaseSentryOptions();

Sentry.init({
  ...base,
  integrations: [
    Sentry.replayIntegration({
      maskAllText: true,
      blockAllMedia: true,
    }),
  ],
  replaysSessionSampleRate: Number(process.env.SENTRY_REPLAYS_SESSION_SAMPLE_RATE ?? 0),
  replaysOnErrorSampleRate: Number(process.env.SENTRY_REPLAYS_ON_ERROR_SAMPLE_RATE ?? 1),
});

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
