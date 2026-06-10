"use client";

import { Suspense } from "react";
import BillingWorkspace from "../../../components/billing/BillingWorkspace";

function MallBillingPageInner() {
  return <BillingWorkspace audience="mall_owner" returnPath="/mall-dashboard/billing" />;
}

export default function MallBillingPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-zinc-600">…</div>}>
      <MallBillingPageInner />
    </Suspense>
  );
}
