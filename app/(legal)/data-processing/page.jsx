import { buildLegalMetadata } from "../../../lib/legal/metadata";
import { LegalPageClient } from "../../../components/legal/LegalPageClient";

export const metadata = buildLegalMetadata("data-processing");

export default function DataProcessingPage() {
  return <LegalPageClient slug="data-processing" />;
}
