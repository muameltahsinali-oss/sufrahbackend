import MallRenderer from "../../../../components/mall/MallRenderer";
import MallPublicErrorState from "../../../../components/mall/MallPublicErrorState";
import { menuApi } from "../../../../features/menu/menu.api";

export const dynamic = "force-dynamic";

export default async function MallPage({ params, searchParams }) {
  const { slug } = await params;
  const resolvedSearchParams = await searchParams;
  const entrySource = resolvedSearchParams?.source || null;

  try {
    const json = await menuApi.getPublicMall(slug);
    const mall = json?.data;

    if (!mall) {
      return <MallPublicErrorState variant="notFound" />;
    }

    return <MallRenderer mall={mall} entrySource={entrySource} />;
  } catch (error) {
    console.error("Mall page load error:", error);

    const isNotFound = error?.status === 404;

    return (
      <MallPublicErrorState
        variant={isNotFound ? "notFound" : "loadError"}
        message={isNotFound ? undefined : error?.message}
      />
    );
  }
}
