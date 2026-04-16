import PublicMenuClient from "../../../components/menu/PublicMenuClient";
import PublicMenuNotFound from "../../../components/public/PublicMenuNotFound";
import { menuApi } from "../../../features/menu/menu.api";

export const dynamic = "force-dynamic";

async function getMenu(slug) {
  try {
    const json = await menuApi.getPublishedMenuBySlug(slug);
    return json?.data ?? null;
  } catch {
    return null;
  }
}

export default async function PublicMenuPage({ params }) {
  const { slug } = await params;
  const data = await getMenu(slug);

  if (!data) {
    return <PublicMenuNotFound />;
  }

  return <PublicMenuClient data={data} />;
}

