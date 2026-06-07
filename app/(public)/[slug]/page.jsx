import PublicMenuClient from "../../../components/menu/PublicMenuClient";
import PublicMenuNotFound from "../../../components/public/PublicMenuNotFound";
import { menuApi } from "../../../features/menu/menu.api";

export const dynamic = "force-dynamic";

async function getMenu(slug, mallSlug) {
  try {
    const json = await menuApi.getPublishedMenuBySlug(slug, mallSlug);
    return json?.data ?? null;
  } catch {
    return null;
  }
}

export default async function PublicMenuPage({ params, searchParams }) {
  const { slug } = await params;
  const resolvedSearchParams = await searchParams;
  const mallSlug = resolvedSearchParams?.mall;
  const data = await getMenu(slug, mallSlug);

  if (!data) {
    return <PublicMenuNotFound />;
  }

  return <PublicMenuClient data={data} />;
}

