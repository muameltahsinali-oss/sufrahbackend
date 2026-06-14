import { buildLegalMetadata } from "../../../lib/legal/metadata";
import { LegalPageClient } from "../../../components/legal/LegalPageClient";

export const metadata = buildLegalMetadata("acceptable-use");

export default function AcceptableUsePage() {
  return <LegalPageClient slug="acceptable-use" />;
}
