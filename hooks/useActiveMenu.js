import { useEffect } from "react";
import { useActiveMenuStore } from "../store/activeMenuStore";

export function useActiveMenu() {
  const activeMenuId = useActiveMenuStore((s) => s.activeMenuId);
  const hydrated = useActiveMenuStore((s) => s.hydrated);
  const setActiveMenuId = useActiveMenuStore((s) => s.setActiveMenuId);
  const clearActiveMenu = useActiveMenuStore((s) => s.clearActiveMenu);
  const hydrateFromStorage = useActiveMenuStore((s) => s.hydrateFromStorage);

  useEffect(() => {
    hydrateFromStorage();
  }, [hydrateFromStorage]);

  return { activeMenuId, hydrated, setActiveMenuId, clearActiveMenu };
}

