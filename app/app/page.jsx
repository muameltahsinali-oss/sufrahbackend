"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { isAuthenticated } from "../../lib/auth";
import { getAuthUser } from "../../lib/authSession";
import { restaurantAppHomeForRole } from "../../lib/native/restaurantAppAuth";

export default function RestaurantAppIndexPage() {
  const router = useRouter();
  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace("/app/login");
      return;
    }
    const user = getAuthUser();
    router.replace(restaurantAppHomeForRole(user?.role));
  }, [router]);
  return null;
}
