import { redirect } from "next/navigation";
import PublicMenuClient from "../../../components/menu/PublicMenuClient";
import PublicMenuNotFound from "../../../components/public/PublicMenuNotFound";
import PublicMenuSuspended from "../../../components/public/PublicMenuSuspended";
import { menuApi } from "../../../features/menu/menu.api";
import { ApiError } from "../../../lib/api/errors";

export const dynamic = "force-dynamic";

async function getMenu(slug, mallSlug) {
  try {
    const json = await menuApi.getPublishedMenuBySlug(slug, mallSlug);
    return { data: json?.data ?? null, suspended: false };
  } catch (err) {
    if (err instanceof ApiError && err.status === 403) {
      const code = err.payload?.code || err.payload?.error;
      if (code === "subscription_expired") {
        return { data: null, suspended: true, menuName: err.payload?.menu_name || null };
      }
    }
    return { data: null, suspended: false };
  }
}

export default async function PublicMenuPage({ params, searchParams }) {
  const { slug } = await params;
  const normalized = String(slug || "").toLowerCase();
  if (normalized === "app") {
    redirect("/app");
  }
  const reserved = new Set([
    "dashboard",
    "admin",
    "sales",
    "rep",
    "reseller",
    "auth",
    "api",
    "mall",
    "pricing",
    "contact",
    "templates",
  ]);
  if (reserved.has(normalized)) {
    return <PublicMenuNotFound />;
  }
  const resolvedSearchParams = await searchParams;
  const mallSlug = resolvedSearchParams?.mall;
  const result = await getMenu(slug, mallSlug);

  if (result.suspended) {
    return <PublicMenuSuspended menuName={result.menuName} />;
  }

  if (!result.data) {
    return <PublicMenuNotFound />;
  }

  return <PublicMenuClient data={result.data} />;
}
