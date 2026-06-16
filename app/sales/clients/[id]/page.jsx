"use client";

import { useMemo } from "react";
import { useParams } from "next/navigation";
import ClientDetailWorkspace from "../../../rep/clients/ClientDetailWorkspace";

export default function SalesClientDetailsPage() {
  const params = useParams();
  const ownerId = useMemo(() => Number(params?.id || 0), [params]);

  return <ClientDetailWorkspace mode="manager" ownerId={ownerId} />;
}
