"use client";

import { Component } from "react";

export default class TemplatePreviewErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidUpdate(prevProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.failed) {
      this.setState({ failed: false });
    }
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="flex h-full min-h-[120px] items-center justify-center rounded-xl border border-dashed border-zinc-200 bg-zinc-50 px-3 text-center text-[11px] text-zinc-500">
          {this.props.fallbackLabel}
        </div>
      );
    }
    return this.props.children;
  }
}
