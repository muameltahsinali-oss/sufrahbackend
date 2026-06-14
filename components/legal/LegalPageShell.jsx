"use client";

import { LandingNav } from "../landing/LandingNav";
import { LandingFooter } from "../landing/LandingFooter";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";

export function LegalPageShell({ children, className }) {
  const { dir } = useI18n();
  const year = new Date().getFullYear();

  return (
    <div
      className={cn(
        "legal-page-root min-h-dvh bg-paper text-ink antialiased flex flex-col transition-colors duration-300",
        className,
      )}
      dir={dir}
    >
      <LandingNav />
      <main className="flex-grow">{children}</main>
      <LandingFooter year={year} />
    </div>
  );
}
