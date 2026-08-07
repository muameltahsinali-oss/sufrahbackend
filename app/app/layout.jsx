"use client";

import AuthGoogleProvider from "../../components/auth/AuthGoogleProvider";
import RestaurantAppShell from "../../components/restaurantApp/RestaurantAppShell";

export default function RestaurantAppLayout({ children }) {
  return (
    <AuthGoogleProvider>
      <RestaurantAppShell>{children}</RestaurantAppShell>
    </AuthGoogleProvider>
  );
}
