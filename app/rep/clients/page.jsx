"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function RepClientsAliasPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/rep");
  }, [router]);

  return null;
}
