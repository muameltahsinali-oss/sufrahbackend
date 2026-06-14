import { buildLegalMetadata } from "../../../lib/legal/metadata";
import { LegalPageClient } from "../../../components/legal/LegalPageClient";

export const metadata = buildLegalMetadata("privacy");

export default function PrivacyPage() {
  return <LegalPageClient slug="privacy" />;
}
