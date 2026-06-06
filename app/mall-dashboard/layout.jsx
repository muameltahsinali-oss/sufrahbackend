"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { isAuthenticated } from "../../lib/auth";
import { menuApi } from "../../features/menu/menu.api";
import { BrandLogo } from "../../components/ui/BrandLogo";
import { getAuthUser, setAuthUser } from "../../lib/authSession";

export default function MallDashboardLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [authed, setAuthed] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const ok = isAuthenticated();
    if (!ok) {
      router.replace(`/auth/login?next=/mall-dashboard`);
    } else {
      setAuthed(true);
      const cached = getAuthUser();
      if (cached) setUser(cached);

      menuApi.getMe().then((res) => {
        if (res?.data?.user) {
          setAuthUser(res.data.user);
          setUser(res.data.user);
          if (res.data.user.role !== 'mall_owner') {
             router.replace('/dashboard');
          }
        }
      }).catch(() => {});
    }
  }, [router]);

  if (!authed) return null;

  const links = [
    { href: "/mall-dashboard", label: "Overview" },
    { href: "/mall-dashboard/restaurants", label: "Restaurants" },
    { href: "/mall-dashboard/categories", label: "Categories" },
    { href: "/mall-dashboard/announcements", label: "Announcements" },
    { href: "/mall-dashboard/analytics", label: "Analytics" },
  ];

  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-900" dir="ltr">
      <aside className="w-64 border-r border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-8 flex items-center">
          <BrandLogo className="h-8 w-auto" />
          <span className="ml-3 text-lg font-bold text-gray-800">Mall Admin</span>
        </div>
        <nav className="space-y-2">
          {links.map((link) => {
            const active = pathname === link.href;
            return (
              <Link 
                key={link.href} 
                href={link.href} 
                className={`block rounded-lg px-4 py-2 text-sm font-medium transition ${active ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`}
              >
                {link.label}
              </Link>
            );
          })}
          <div className="pt-4 mt-4 border-t border-gray-100">
            <Link 
              href="/dashboard" 
              className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-50 transition"
            >
              <span>←</span>
              <span>إدارة قائمة الطعام</span>
            </Link>
            <button
              onClick={() => {
                router.push("/auth/logout");
              }}
              className="w-full flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 transition mt-1 text-left"
            >
              <span>تسجيل الخروج</span>
            </button>
          </div>
        </nav>
      </aside>
      <main className="flex-1 p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
