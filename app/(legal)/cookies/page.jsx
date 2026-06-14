import { buildLegalMetadata } from "../../../lib/legal/metadata";
import { LegalPageClient } from "../../../components/legal/LegalPageClient";

export const metadata = buildLegalMetadata("cookies");

export default function CookiesPage() {
  return <LegalPageClient slug="cookies" />;
}
