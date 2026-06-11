"use client";

import { useState } from "react";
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
      {!hideOnSupportPage ? (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="fixed bottom-5 end-5 z-[60] flex h-12 items-center gap-2 rounded-full bg-brand px-4 text-sm font-semibold text-white shadow-lg hover:bg-brand/90"
          aria-label={t("support.ayan.open")}
        >
          <span className="text-base">✦</span>
          {t("support.ayan.badge")}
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
