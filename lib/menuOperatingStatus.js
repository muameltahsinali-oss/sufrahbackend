import { normalizeMenuSettings } from "./menuSettings";

const DAY_NAMES = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

function asBool(value, fallback) {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return Boolean(value);
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    if (["true", "1", "yes", "on"].includes(normalized)) return true;
    if (["false", "0", "no", "off"].includes(normalized)) return false;
  }
  return fallback;
}

export function manualAcceptingOrders(menuOrSettings) {
  const settings =
    menuOrSettings?.settings && typeof menuOrSettings.settings === "object"
      ? menuOrSettings.settings
      : menuOrSettings && typeof menuOrSettings === "object"
        ? menuOrSettings
        : {};
  const normalized = normalizeMenuSettings(settings);
  if (!Object.prototype.hasOwnProperty.call(normalized, "accepting_orders")) return true;
  return asBool(normalized.accepting_orders, true);
}

export function modeAllowsOrders(menu) {
  if (!menu) return false;
  if (menu.is_mall_mode) return true;
  const mode = String(menu.mode || "online").toLowerCase();
  return mode === "online" || mode === "both";
}

function resolveScheduleStatus(settings, timezone = "Asia/Baghdad") {
  const operatingHours = Array.isArray(settings?.operating_hours) ? settings.operating_hours : null;
  if (!operatingHours?.length) {
    return { status: "open_now", is_open: true, text: "" };
  }

  try {
    const now = new Date();
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      weekday: "long",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const parts = formatter.formatToParts(now);
    const weekday = parts.find((p) => p.type === "weekday")?.value?.toLowerCase() || "";
    const hour = parts.find((p) => p.type === "hour")?.value || "00";
    const minute = parts.find((p) => p.type === "minute")?.value || "00";
    const currentTime = `${hour}:${minute}`;
    const currentDay = DAY_NAMES.includes(weekday) ? weekday : weekday.toLowerCase();

    const todayHours = operatingHours.find((row) => String(row?.day || "").toLowerCase() === currentDay);
    if (!todayHours || todayHours.closed) {
      return { status: "closed", is_open: false, text: "" };
    }

    const openTime = String(todayHours.open || "09:00");
    const closeTime = String(todayHours.close || "22:00");
    let isOpen = false;
    if (closeTime > openTime) {
      isOpen = currentTime >= openTime && currentTime <= closeTime;
    } else {
      isOpen = currentTime >= openTime || currentTime <= closeTime;
    }

    return {
      status: isOpen ? "open_now" : "closed",
      is_open: isOpen,
      text: "",
    };
  } catch {
    return { status: "open_now", is_open: true, text: "" };
  }
}

export function resolveMenuOperatingStatus(menu) {
  if (!menu) {
    return {
      accepting_orders: true,
      is_currently_open: false,
      operating_status: "closed",
      operating_status_text: "",
    };
  }

  if (menu.is_currently_open != null && menu.operating_status) {
    return {
      accepting_orders: manualAcceptingOrders(menu),
      is_currently_open: Boolean(menu.is_currently_open),
      operating_status: menu.operating_status,
      operating_status_text: menu.operating_status_text || "",
    };
  }

  const settings = normalizeMenuSettings(menu.settings);
  const acceptingOrders = manualAcceptingOrders(settings);

  if (!acceptingOrders) {
    return {
      accepting_orders: false,
      is_currently_open: false,
      operating_status: "closed",
      operating_status_text: "",
    };
  }

  if (!modeAllowsOrders(menu)) {
    return {
      accepting_orders: true,
      is_currently_open: false,
      operating_status: "closed",
      operating_status_text: "",
    };
  }

  const schedule = resolveScheduleStatus(settings);
  return {
    accepting_orders: true,
    is_currently_open: schedule.is_open,
    operating_status: schedule.status,
    operating_status_text: schedule.text,
  };
}

export function isMenuAcceptingOrders(menu) {
  const status = resolveMenuOperatingStatus(menu);
  return Boolean(status.is_currently_open);
}

export function isOrderingEnabledForMenu(menu) {
  if (!menu?.id) return false;
  if (!modeAllowsOrders(menu)) return false;
  return isMenuAcceptingOrders(menu);
}
