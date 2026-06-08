import OrderTrackingClient from "./OrderTrackingClient";
import { menuApi } from "../../../../../features/menu/menu.api";

export default async function OrderTrackingPage({ params }) {
  const { tracking_id } = await params;

  let initialOrder = null;
  try {
    const res = await menuApi.getPublicTrackingOrder(tracking_id);
    initialOrder = res?.data;
  } catch (err) {
    // We can handle initial fetch failure on the client side
    console.error("Failed to fetch initial order:", err);
  }

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col font-sans" dir="rtl">
      <header className="bg-white border-b border-zinc-200 px-4 py-4 sticky top-0 z-10">
        <h1 className="text-lg font-bold text-zinc-900 text-center">تتبع الطلب</h1>
      </header>
      <main className="flex-1 max-w-md w-full mx-auto p-4">
        <OrderTrackingClient trackingId={tracking_id} initialOrder={initialOrder} />
      </main>
    </div>
  );
}
