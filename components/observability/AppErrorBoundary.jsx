"use client";

import { Component } from "react";
import * as Sentry from "@sentry/nextjs";

export default class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
      Sentry.captureException(error, { extra: { componentStack: errorInfo?.componentStack } });
    }
    if (typeof this.props.onError === "function") {
      this.props.onError(error, errorInfo);
    }
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <div className="mx-auto max-w-lg rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center" dir="auto">
          <h2 className="text-lg font-semibold text-rose-900">حدث خطأ غير متوقع</h2>
          <p className="mt-2 text-sm text-rose-800">يرجى تحديث الصفحة. إذا استمرت المشكلة تواصل مع الدعم.</p>
          <button
            type="button"
            className="mt-4 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white"
            onClick={() => window.location.reload()}
          >
            تحديث الصفحة
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
