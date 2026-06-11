import { NextResponse } from "next/server";
import { verifyBearerFromRequest } from "../../../../../lib/api/serverAuth";
import { getTemplatePreviewDetail } from "../../../../../lib/ai/ayan/templateCatalogTool";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const AYAN_ROLES = new Set(["owner", "cashier", "mall_owner", "platform_admin", "sales_rep", "sales_manager"]);

export async function GET(request) {
  const auth = await verifyBearerFromRequest(request, { roles: AYAN_ROLES });
  if (!auth.ok) {
    return NextResponse.json({ message: auth.message }, { status: auth.status });
  }

  const { searchParams } = new URL(request.url);
  const templateId = searchParams.get("template_id") || searchParams.get("id");
  const locale = searchParams.get("locale") === "en" ? "en" : "ar";

  if (!templateId) {
    return NextResponse.json({ message: "template_id is required." }, { status: 400 });
  }

  const preview = getTemplatePreviewDetail(templateId, auth.user, locale);
  return NextResponse.json({ data: preview });
}
