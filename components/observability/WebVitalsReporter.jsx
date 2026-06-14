"use client";

import { useReportWebVitals } from "next/web-vitals";
import * as Sentry from "@sentry/nextjs";

export default function WebVitalsReporter() {
  useReportWebVitals((metric) => {
    if (!process.env.NEXT_PUBLIC_SENTRY_DSN) return;
    Sentry.metrics?.distribution?.(`web_vital.${metric.name}`, metric.value, {
      unit: metric.name === "CLS" ? "" : "millisecond",
      attributes: {
        id: metric.id,
        rating: metric.rating,
        navigationType: metric.navigationType,
      },
    });
  });
  return null;
}
