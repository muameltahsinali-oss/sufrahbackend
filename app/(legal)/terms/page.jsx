import { buildLegalMetadata } from "../../../lib/legal/metadata";
import { LegalPageClient } from "../../../components/legal/LegalPageClient";

export const metadata = buildLegalMetadata("terms");

export default function TermsPage() {
  return <LegalPageClient slug="terms" />;
}
