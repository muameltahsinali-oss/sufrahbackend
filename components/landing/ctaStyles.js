/**
 * Shared landing CTAs — primary: brand red → ink on hover; secondary: outline on paper.
 * Uses CSS variables so styles work regardless of Tailwind theme token generation.
 */

export const landingCtaPrimary =
  "inline-flex items-center justify-center rounded-lg border-2 border-[color:var(--brand-red)] bg-[color:var(--brand-red)] px-6 py-3 text-sm font-semibold text-white shadow-[0_10px_28px_rgba(0,0,0,0.18)] transition hover:-translate-y-0.5 hover:border-ink hover:bg-ink hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/35";

export const landingCtaPrimarySm =
  "inline-flex items-center justify-center rounded-lg border-2 border-[color:var(--brand-red)] bg-[color:var(--brand-red)] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:border-ink hover:bg-ink hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/35";

export const landingCtaPrimaryLg =
  "inline-flex items-center justify-center rounded-lg border-2 border-[color:var(--brand-red)] bg-[color:var(--brand-red)] px-8 py-3 text-sm font-semibold text-white shadow-[0_10px_28px_rgba(0,0,0,0.18)] transition hover:-translate-y-0.5 hover:border-ink hover:bg-ink hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/35";

/** Red panel or dark footer — light ring so the button reads on same-tone backgrounds */
export const landingCtaPrimaryOnDark =
  "inline-flex items-center justify-center rounded-lg border-2 border-white/90 bg-[color:var(--brand-red)] px-6 py-3 text-sm font-semibold text-white shadow-[0_10px_28px_rgba(0,0,0,0.22)] transition hover:-translate-y-0.5 hover:border-ink hover:bg-ink hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40";

export const landingCtaPrimaryOnDarkSm =
  "inline-flex min-h-10 items-center justify-center rounded-lg border-2 border-white/90 bg-[color:var(--brand-red)] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:border-ink hover:bg-ink hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40";

export const landingCtaSecondary =
  "inline-flex items-center justify-center rounded-lg border-2 border-black/10 bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:-translate-y-0.5 hover:border-ink/20 hover:bg-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/10";

export const landingCtaSecondaryMuted =
  "inline-flex items-center justify-center rounded-lg border-2 border-black/10 bg-white px-6 py-3 text-sm font-semibold text-graphite transition hover:-translate-y-0.5 hover:border-silver hover:bg-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/10";

export const landingCtaGhostOnDark =
  "inline-flex min-h-10 items-center justify-center rounded-lg border-2 border-white/25 bg-transparent px-4 py-2 text-sm font-semibold text-white transition hover:border-white/40 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30";
