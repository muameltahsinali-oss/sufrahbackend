"use client";

import { RESTAURANT_APP_ROLES } from "../appEnv/constants";

export function isRestaurantAppRole(role) {
  return RESTAURANT_APP_ROLES.includes(String(role || "").toLowerCase());
}

export function restaurantAppHomeForRole(role) {
  return String(role || "").toLowerCase() === "cashier" ? "/app/orders" : "/app/home";
}
