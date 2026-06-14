import * as Sentry from "@sentry/nextjs";
import { getBaseSentryOptions } from "./lib/observability/sentryOptions";

Sentry.init({
  ...getBaseSentryOptions(),
});
