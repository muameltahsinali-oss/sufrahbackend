"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "../ui/cn";

const TABS = [
  { href: "/app/home", label: "الرئيسية", icon: "home", roles: ["owner"] },
  { href: "/app/orders", label: "الطلبات", icon: "orders", roles: ["owner", "cashier"] },
  { href: "/app/menu", label: "المنيو", icon: "menu", roles: ["owner", "cashier"] },
  { href: "/app/account", label: "حسابي", icon: "account", roles: ["owner", "cashier"] },
];

function TabIcon({ name, active }) {
  const common = {
    className: cn("h-5 w-5", active ? "text-brand" : "text-zinc-400"),
    fill: "none",
    viewBox: "0 0 24 24",
    "aria-hidden": true,
  };
  if (name === "home") {
    return (
      <svg {...common}>
        <path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    );
  }
  if (name === "orders") {
    return (
      <svg {...common}>
        <path d="M7 7h10M7 12h10M7 17h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M6 3h12a2 2 0 0 1 2 2v15l-3-2-3 2-3-2-3 2-2-1V5a2 2 0 0 1 2-2Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    );
  }
  if (name === "menu") {
    return (
      <svg {...common}>
        <path d="M4 7h16M4 12h16M4 17h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

export default function RestaurantAppBottomNav({ role = "owner" }) {
  const pathname = usePathname();
  const r = String(role || "owner").toLowerCase();
  const tabs = TABS.filter((t) => t.roles.includes(r));

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-zinc-200 bg-white/95 backdrop-blur-md"
      style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
      aria-label="التنقل الرئيسي"
    >
      <ul className="mx-auto flex max-w-lg items-stretch justify-around px-2 pt-1">
        {tabs.map((tab) => {
          const active = pathname === tab.href || pathname.startsWith(`${tab.href}/`);
          return (
            <li key={tab.href} className="flex-1">
              <Link
                href={tab.href}
                className={cn(
                  "flex flex-col items-center gap-0.5 px-2 py-2 text-[11px] font-semibold transition",
                  active ? "text-brand" : "text-zinc-500",
                )}
              >
                <TabIcon name={tab.icon} active={active} />
                <span>{tab.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
