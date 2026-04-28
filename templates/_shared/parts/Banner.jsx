"use client";

import { cn } from "../../../components/ui/cn";
import EditableText from "../../../components/menu/builder/EditableText";

export default function Banner({
  props,
  sectionId,
  builder,
  builderEnabled,
  tone = "light",
  variant = "soft", // soft | gradient | poster
  defaultTitle = "عرض خاص",
}) {
  const sk = sectionId || "banner";
  const title = String(props?.title || defaultTitle);
  const subtitle = String(props?.subtitle || "");
  const ctaLabel = String(props?.ctaLabel || "").trim();
  const ctaHref = String(props?.ctaHref || "").trim();

  const isDark = tone === "dark" || tone === "neon";
  const baseSurface = isDark ? "bg-zinc-950 border border-white/10" : "bg-white border border-zinc-200/70";
  const titleClass = isDark ? "text-white" : "text-zinc-900";
  const subtitleClass = isDark ? "text-white/70" : "text-zinc-600";

  if (variant === "gradient") {
    return (
      <div className="mt-6 overflow-hidden rounded-[var(--safrah-radius)] shadow-soft">
        <div
          className="relative p-6 text-white"
          style={{
            background:
              "linear-gradient(135deg, var(--safrah-primary) 0%, var(--safrah-accent, var(--safrah-primary)) 100%)",
          }}
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <EditableText
                enabled={builderEnabled}
                value={title}
                className="text-base font-semibold text-white"
                onCommit={(v) => builder?.updateSectionProps?.(sk, { title: String(v || "") })}
              />
              <EditableText
                enabled={builderEnabled}
                value={subtitle}
                placeholder="Subtitle…"
                className="mt-1 text-sm text-white/85"
                onCommit={(v) => builder?.updateSectionProps?.(sk, { subtitle: String(v || "") })}
              />
            </div>
            {ctaLabel && ctaHref ? (
              <a
                href={ctaHref}
                className="inline-flex h-10 items-center justify-center rounded-full bg-white px-5 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-100"
              >
                <EditableText
                  enabled={builderEnabled}
                  value={ctaLabel}
                  className="text-sm font-semibold text-zinc-900"
                  onCommit={(v) => builder?.updateSectionProps?.(sk, { ctaLabel: String(v || "") })}
                  as="span"
                />
              </a>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("mt-6 overflow-hidden rounded-[var(--safrah-radius)] shadow-soft", baseSurface)}>
      <div className="p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <EditableText
              enabled={builderEnabled}
              value={title}
              className={cn("text-sm font-semibold", titleClass)}
              onCommit={(v) => builder?.updateSectionProps?.(sk, { title: String(v || "") })}
            />
            <EditableText
              enabled={builderEnabled}
              value={subtitle}
              placeholder="Subtitle…"
              className={cn("mt-1 text-sm", subtitleClass)}
              onCommit={(v) => builder?.updateSectionProps?.(sk, { subtitle: String(v || "") })}
            />
          </div>
          {ctaLabel && ctaHref ? (
            <a
              href={ctaHref}
              className="inline-flex h-10 items-center justify-center rounded-[calc(var(--safrah-radius)-6px)] px-4 text-sm font-semibold text-white transition hover:opacity-95"
              style={{ background: "var(--safrah-primary)" }}
            >
              <EditableText
                enabled={builderEnabled}
                value={ctaLabel}
                className="text-sm font-semibold text-white"
                onCommit={(v) => builder?.updateSectionProps?.(sk, { ctaLabel: String(v || "") })}
                as="span"
              />
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}
