"use client";

import Link from "next/link";
import { useI18n } from "../../../lib/i18n/useI18n";
import { cn } from "../../../components/ui/cn";

const LINKS = [
  { href: "/admin/platform", key: "admin.nav.platform", descKey: "admin.operations.card.platform.desc", icon: "◆" },
  { href: "/admin/errors", key: "admin.nav.errors", descKey: "admin.operations.card.errors.desc", icon: "⚠" },
  { href: "/admin/audit", key: "admin.nav.audit", descKey: "admin.operations.card.audit.desc", icon: "☰" },
  { href: "/admin/health", key: "admin.nav.health", descKey: "admin.operations.card.health.desc", icon: "♥" },
];

export default function AdminOperationsHubPage() {
  const { t } = useI18n();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-ink">{t("admin.operations.title")}</h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-graphite">{t("admin.operations.subtitle")}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {LINKS.map((item, i) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "group relative overflow-hidden rounded-2xl border border-black/8 bg-gradient-to-br from-white to-mist/40 p-5 shadow-sm transition-all duration-200 ease-out hover:border-black/15 hover:shadow-md motion-safe:hover:-translate-y-0.5",
            )}
            style={{ transitionDelay: `${i * 25}ms` }}
          >
            <span className="text-lg opacity-80" aria-hidden>
              {item.icon}
            </span>
            <h2 className="mt-3 text-base font-semibold text-ink group-hover:text-ink">{t(item.key)}</h2>
            <p className="mt-2 text-sm leading-relaxed text-graphite">{t(item.descKey)}</p>
            <span className="mt-4 inline-flex text-xs font-semibold text-ink underline-offset-4 group-hover:underline">
              {t("admin.operations.open")}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
