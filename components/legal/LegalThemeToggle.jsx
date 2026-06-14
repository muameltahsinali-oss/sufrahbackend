"use client";

import { useEffect, useState } from "react";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";

const STORAGE_KEY = "tawlah_legal_theme_v1";

export function LegalThemeToggle({ className }) {
  const { isAr } = useI18n();
  const [dark, setDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === "dark") setDark(true);
      else if (stored === "light") setDark(false);
      else setDark(window.matchMedia("(prefers-color-scheme: dark)").matches);
    } catch {
      setDark(false);
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const root = document.querySelector(".legal-page-root");
    if (root) {
      root.classList.toggle("legal-dark", dark);
    }
    try {
      localStorage.setItem(STORAGE_KEY, dark ? "dark" : "light");
    } catch {
      /* ignore */
    }
  }, [dark, mounted]);

  if (!mounted) return null;

  return (
    <button
      type="button"
      onClick={() => setDark((d) => !d)}
      className={cn(
        "legal-theme-toggle inline-flex items-center gap-2 rounded-lg border border-ink/10 px-3 py-1.5 text-xs font-medium text-ash transition-colors hover:border-ink/20 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/35 print:hidden",
        className,
      )}
      aria-pressed={dark}
      aria-label={isAr ? "تبديل الوضع الداكن" : "Toggle dark mode"}
    >
      {dark ? (isAr ? "☀️ فاتح" : "☀️ Light") : isAr ? "🌙 داكن" : "🌙 Dark"}
    </button>
  );
}
