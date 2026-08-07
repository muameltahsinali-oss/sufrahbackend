"use client";

import RestaurantAppOffline from "../../../components/restaurantApp/RestaurantAppOffline";

export default function RestaurantAppOfflinePage() {
  return (
    <RestaurantAppOffline
      onRetry={() => {
        if (typeof navigator !== "undefined" && navigator.onLine) {
          window.location.href = "/app";
        } else {
          window.location.reload();
        }
      }}
    />
  );
}
