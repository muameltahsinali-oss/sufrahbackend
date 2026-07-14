"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useI18n } from "../../lib/i18n/useI18n";
import { cn } from "../ui/cn";

export default function ResellerMenuSubNav({ menuId, menuName }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { t } = useI18n();
  const base = `/reseller/menus/${menuId}`;
  const tab = searchParams.get("tab") || "content";

  const items = [
    { id: "content", href: `${base}/workspace?tab=content`, label: t("reseller.menuNav.content") },
    { id: "prices", href: `${base}/workspace?tab=prices`, label: t("reseller.menuNav.prices") },
    { id: "appearance", href: `${base}/appearance`, label: t("reseller.menuNav.appearance") },
    { id: "menuContent", href: `${base}/content`, label: t("reseller.menuNav.menuContent") },
    { id: "settings", href: `${base}/settings`, label: t("reseller.menuNav.settings") },
    { id: "share", href: `${base}/workspace?tab=share`, label: t("reseller.menuNav.share") },
  ];

  function isActive(item) {
    if (item.id === "appearance") return pathname === `${base}/appearance`;
    if (item.id === "menuContent") return pathname === `${base}/content`;
    if (item.id === "settings") return pathname === `${base}/settings`;
    if (pathname !== `${base}/workspace`) return false;
    if (item.id === "share") return tab === "share";
    if (item.id === "prices") return tab === "prices";
    return tab === "content" || !searchParams.get("tab");
  }

  return (
    <div className="mb-5 space-y-3 border-b border-black/5 pb-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <Link href="/reseller/menus" className="text-xs font-medium text-graphite hover:text-ink">
            {t("reseller.menus.back")}
          </Link>
          {menuName ? (
            <p className="mt-1 truncate text-sm font-semibold text-ink">{menuName}</p>
          ) : null}
        </div>
        <Link
          href={`${base}/transfer`}
          className="shrink-0 rounded-xl border border-black/10 bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:bg-mist"
        >
          {t("reseller.menus.transfer")}
        </Link>
      </div>
      <nav className="flex gap-1 overflow-x-auto">
        {items.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            className={cn(
              "shrink-0 rounded-xl px-3 py-2 text-sm font-medium transition",
              isActive(item) ? "bg-mist text-ink shadow-sm" : "text-graphite hover:bg-mist/70",
            )}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
