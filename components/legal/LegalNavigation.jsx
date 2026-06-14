"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { getAllLegalDocuments } from "../../lib/legal/documents";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";

export function LegalNavigation({ className }) {
  const pathname = usePathname();
  const { isAr } = useI18n();
  const docs = getAllLegalDocuments();

  return (
    <nav aria-label={isAr ? "الوثائق القانونية" : "Legal documents"} className={className}>
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-ash">
        {isAr ? "الوثائق القانونية" : "Legal documents"}
      </p>
      <ul className="space-y-1">
        {docs.map((doc) => {
          const active = pathname === doc.path;
          const label = isAr ? doc.shortTitle.ar : doc.shortTitle.en;
          return (
            <li key={doc.slug}>
              <Link
                href={doc.path}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "block rounded-lg px-3 py-2 text-sm transition-colors duration-200",
                  active
                    ? "bg-brand/10 font-semibold text-brand"
                    : "text-ash hover:bg-mist/80 hover:text-ink",
                )}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
