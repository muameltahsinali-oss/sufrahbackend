import MallRenderer from "../../../../components/mall/MallRenderer";

export default async function MallPage({ params }) {
  const { slug } = params;
  
  const apiUrl = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/v2/public/malls/${slug}`;
  
  try {
    const res = await fetch(apiUrl, { cache: 'no-store' });
    if (!res.ok) {
        return <div className="p-10 text-center text-xl text-red-500">Mall not found</div>;
    }
    const json = await res.json();
    const mall = json?.data;
    
    if (!mall) {
        return <div className="p-10 text-center text-xl text-red-500">Mall not found</div>;
    }

    return <MallRenderer mall={mall} />;
  } catch (error) {
    console.error(error);
    return <div className="p-10 text-center text-xl text-red-500">Failed to load mall experience</div>;
  }
}
