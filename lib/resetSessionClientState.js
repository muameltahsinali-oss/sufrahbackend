import { useActiveMenuStore } from "../store/activeMenuStore";
import { useMenuContext } from "../store/menuContext";
import { useMenuStore } from "../store/menuStore";
import { useUserPlanStore } from "../store/userPlanStore";

/** Resets in-memory dashboard stores after storage was cleared. Client-only. */
export function resetInMemorySessionState() {
  if (typeof window === "undefined") return;

  useMenuContext.setState({ activeMenu: null, hydrated: false });
  useMenuStore.getState().resetSession?.();
  useActiveMenuStore.getState().clearActiveMenu();
  useUserPlanStore.setState({
    user: { plan: "starter", subscription_status: "trialing", is_entitled: true },
    hydrated: false,
  });
  useMenuContext.getState().hydrate();
}
