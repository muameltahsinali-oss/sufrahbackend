"use client";

import { Component, Suspense } from "react";
import MenuRenderer from "../../menu/MenuRenderer";
import { Skeleton } from "../../ui/Skeleton";

function MenuPreviewFallback() {
  return (
    <div className="p-4">
      <Skeleton className="h-16 w-full" />
      <Skeleton className="mt-3 h-40 w-full" />
    </div>
  );
}

class MenuPreviewErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    if (typeof this.props.onError === "function") {
      this.props.onError(error);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 text-center text-sm text-zinc-600">
          {this.props.fallbackLabel || "Preview unavailable"}
        </div>
      );
    }
    return this.props.children;
  }
}

export default function EditorMenuPreview({ fallbackLabel, onPreviewError, ...menuRendererProps }) {
  return (
    <MenuPreviewErrorBoundary fallbackLabel={fallbackLabel} onError={onPreviewError}>
      <Suspense fallback={<MenuPreviewFallback />}>
        <MenuRenderer {...menuRendererProps} />
      </Suspense>
    </MenuPreviewErrorBoundary>
  );
}
