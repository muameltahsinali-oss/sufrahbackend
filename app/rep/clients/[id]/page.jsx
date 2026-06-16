"use client";

import { useMemo } from "react";
import { useParams } from "next/navigation";
import ClientDetailWorkspace from "../ClientDetailWorkspace";

export default function RepClientDetailsPage() {
  const params = useParams();
  const ownerId = useMemo(() => Number(params?.id || 0), [params]);

  return <ClientDetailWorkspace mode="rep" ownerId={ownerId} />;
}
