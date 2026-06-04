import MallRenderer from "../../../../../../components/mall/MallRenderer";
import Link from "next/link";

export default async function MallCategoryPage({ params }) {
  const { slug, categorySlug } = params;
  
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

    // In a real Phase 3 we would fetch category specifics. 
    // For Phase 2 Demo, we'll render a specific view using the mall data.
    
    return (
        <div className="min-h-screen bg-gray-50 pb-20 font-sans" dir="ltr">
            {/* Header / Hero */}
            <div className="relative pb-6 bg-white shadow-sm rounded-b-3xl">
                <div 
                    className="h-40 w-full bg-cover bg-center relative rounded-b-3xl"
                    style={{ backgroundImage: mall.cover_image ? `url(${mall.cover_image})` : undefined }}
                >
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent rounded-b-3xl"></div>
                    <div className="absolute top-4 left-4">
                        <Link href={`/mall/${mall.slug}`} className="bg-white/20 hover:bg-white/40 backdrop-blur text-white px-3 py-1.5 rounded-lg text-sm font-medium transition">
                            &larr; Back to {mall.name}
                        </Link>
                    </div>
                    <div className="absolute bottom-6 left-6 right-6">
                        <h1 className="text-3xl font-bold text-white drop-shadow-md capitalize">{categorySlug.replace('-', ' ')}</h1>
                        <p className="text-gray-200 text-sm mt-1">Discover the best {categorySlug.replace('-', ' ')} in the mall</p>
                    </div>
                </div>
            </div>

            <div className="max-w-5xl mx-auto px-4 mt-8 space-y-12">
                <section>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {mall.menus.map(menu => (
                            <Link 
                                href={`/menu/${menu.slug}?mall=${mall.slug}`} 
                                key={menu.id} 
                                className="group bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition block"
                            >
                                <div className="h-40 w-full bg-gray-200 relative overflow-hidden">
                                    {menu.cover_image && (
                                        <img src={menu.cover_image} alt={menu.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                                    )}
                                </div>
                                <div className="p-4 flex items-center justify-between">
                                    <div>
                                        <h3 className="font-bold text-lg text-gray-900">{menu.name}</h3>
                                        <p className="text-sm text-gray-500 mt-1">Tap to view menu</p>
                                    </div>
                                    <div className="h-10 w-10 bg-gray-100 rounded-full flex items-center justify-center group-hover:bg-black group-hover:text-white transition">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
  } catch (error) {
    console.error(error);
    return <div className="p-10 text-center text-xl text-red-500">Failed to load category experience</div>;
  }
}
