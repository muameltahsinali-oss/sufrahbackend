import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { menuApi } from "../../features/menu/menu.api";
import { nanoid } from "nanoid";

function getSessionId() {
  if (typeof window === "undefined") return "ssr";
  let sid = localStorage.getItem("safrah_session_id");
  if (!sid) {
    sid = nanoid();
    localStorage.setItem("safrah_session_id", sid);
  }
  return sid;
}

export function useAnalyticsTracker(menuId, hideChrome, previewMode) {
  const searchParams = useSearchParams();
  const trackedRef = useRef(false);

  useEffect(() => {
    // Only track if it's the actual storefront (not preview, not builder)
    if (hideChrome || previewMode || !menuId || trackedRef.current) return;
    
    trackedRef.current = true;
    const sid = getSessionId();

    const track = async () => {
      try {
        const source = searchParams?.get("source");
        const mallSlug = searchParams?.get("mall");
        const qrSource = searchParams?.get("qr_source") || (source === "qr" ? "Generic QR" : null);
        const mallSource = mallSlug ? `mall:${mallSlug}` : null;
        const viewSource = mallSource || (source && source !== "qr" ? source : undefined);

        if (source === "qr" || qrSource) {
          await menuApi.postMenuEvent(menuId, {
            session_id: sid,
            type: "qr_scan",
            source: mallSource || qrSource,
          });
        }
        await menuApi.postMenuEvent(menuId, {
          session_id: sid,
          type: "menu_view",
          source: viewSource,
        });
      } catch (e) {
        // ignore analytics failures
      }
    };
    track();
  }, [menuId, hideChrome, previewMode, searchParams]);

  const trackProductView = async (itemId) => {
    if (hideChrome || previewMode || !menuId) return;
    try {
      await menuApi.postMenuEvent(menuId, { session_id: getSessionId(), type: "product_view", item_id: itemId });
    } catch (e) {}
  };

  const trackAddToCart = async (itemId) => {
    if (hideChrome || previewMode || !menuId) return;
    try {
      await menuApi.postMenuEvent(menuId, { session_id: getSessionId(), type: "add_to_cart", item_id: itemId });
    } catch (e) {}
  };

  return { trackProductView, trackAddToCart, getSessionId };
}
