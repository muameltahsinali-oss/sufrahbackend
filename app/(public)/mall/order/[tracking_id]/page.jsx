import OrderTrackingRedirect from "./OrderTrackingRedirect";

export default async function OrderTrackingPage({ params }) {
  const { tracking_id } = await params;
  return <OrderTrackingRedirect trackingId={tracking_id} />;
}
