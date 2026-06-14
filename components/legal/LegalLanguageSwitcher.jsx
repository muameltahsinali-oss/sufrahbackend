"use client";

import { LanguageToggle } from "../ui/LanguageToggle";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";

export function LegalLanguageSwitcher({ className }) {
  const { isAr } = useI18n();

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <span className="text-xs font-medium text-ash">
        {isAr ? "اللغة" : "Language"}
      </span>
      <LanguageToggle />
    </div>
  );
}
