"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "../../../lib/i18n/useI18n";
import { cn } from "../../../components/ui/cn";

export default function AdminSubscriptionsLayout({ children }) {
  const { t } = useI18n();
  const pathname = usePathname();

  const links = [
    { href: "/admin/subscriptions/plans", key: "admin.nav.plans" },
    { href: "/admin/subscriptions", key: "admin.nav.subscriptions" },
    { href: "/admin/subscriptions/payments", key: "admin.nav.payments" },
  ];

  return (
    <div className="space-y-6">
      <nav className="flex flex-wrap gap-1 rounded-xl border border-black/5 bg-mist/40 p-1">
        {links.map((l) => {
          const active = pathname === l.href || pathname?.startsWith(`${l.href}/`);
          return (
            <Link
              key={l.href}
              href={l.href}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium transition",
                active ? "bg-white text-ink shadow-sm" : "text-graphite hover:text-ink",
              )}
            >
              {t(l.key)}
            </Link>
          );
        })}
      </nav>
      {children}
    </div>
  );
}
