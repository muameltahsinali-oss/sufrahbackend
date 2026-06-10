"use client";

import { Suspense } from "react";
import BillingWorkspace from "../../../components/billing/BillingWorkspace";

function BillingPageInner() {
  return <BillingWorkspace audience="owner" returnPath="/dashboard/billing" />;
}

export default function BillingPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-zinc-600">…</div>}>
      <BillingPageInner />
    </Suspense>
  );
}
