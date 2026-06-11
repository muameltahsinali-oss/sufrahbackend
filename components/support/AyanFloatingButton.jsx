"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { usePathname } from "next/navigation";
import { useI18n } from "../../lib/i18n/useI18n";
import { useMenuContext } from "../../store/menuContext";
import AyanChatPanel from "./AyanChatPanel";

export default function AyanFloatingButton({ audience = "owner", menuId = null, menuName = "" }) {
  const { t } = useI18n();
  const pathname = usePathname();
  const activeMenu = useMenuContext((s) => s.activeMenu);
  const resolvedMenuId = menuId ?? activeMenu?.id ?? null;
  const resolvedMenuName = menuName || activeMenu?.name || "";
  const [open, setOpen] = useState(false);

  if (pathname?.includes("/support") && open) {
    // Full page chat is shown on support page
  }

  const hideOnSupportPage = pathname?.endsWith("/support");

  return (
    <>
      {!hideOnSupportPage && !open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] end-4 z-[60] flex h-12 w-12 items-center justify-center gap-2 rounded-full bg-brand text-sm font-semibold text-white shadow-lg shadow-brand/25 hover:bg-brand/90 sm:end-5 sm:w-auto sm:px-4"
          aria-label={t("support.ayan.open")}
        >
          <Sparkles className="h-4 w-4" strokeWidth={2} />
          <span className="hidden sm:inline">{t("support.ayan.badge")}</span>
        </button>
      ) : null}

      {open && !hideOnSupportPage ? (
        <AyanChatPanel
          audience={audience}
          menuId={resolvedMenuId}
          menuName={resolvedMenuName}
          embedded={false}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </>
  );
}
