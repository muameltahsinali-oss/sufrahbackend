import { LandingPage } from "../components/landing/LandingPage";
import { fetchLandingSectionsServer } from "../lib/landing/fetchLandingSectionsServer";

export const metadata = {
  title: "Tawlah — Digital menu, QR ordering & smart import",
  description:
    "Build a digital restaurant menu, share QR codes, take mobile orders, and optionally import items from a photo with AI. One platform for modern hospitality.",
};

export default async function HomePage() {
  const initialSectionVisibility = await fetchLandingSectionsServer();
  return <LandingPage initialSectionVisibility={initialSectionVisibility} />;
}
