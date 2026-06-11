/**
 * Gemini function declarations for Ayan actions.
 * Mutating tools return proposed_action to the client for confirmation.
 */

const DIAGNOSTIC_TOOLS = [
  {
    name: "diagnose_menu_visibility",
    description: "Diagnose why a menu may not be visible or appears closed. Returns findings and optional fix.",
    parameters: { type: "object", properties: {} },
  },
  {
    name: "diagnose_qr_issue",
    description: "Diagnose QR code or public menu link issues.",
    parameters: { type: "object", properties: {} },
  },
  {
    name: "diagnose_orders_issue",
    description: "Diagnose why orders are not being received.",
    parameters: { type: "object", properties: {} },
  },
  {
    name: "diagnose_mall_listing_issue",
    description: "Diagnose mall listing or restaurant visibility inside a mall.",
    parameters: { type: "object", properties: {} },
  },
];

export function getAyanToolDeclarations(context) {
  const perms = context?.permissions || {};
  const tools = [
    {
      name: "get_menu_summary",
      description: "Get a summary of the active menu including item counts and settings.",
      parameters: { type: "object", properties: {} },
    },
    {
      name: "list_platform_features",
      description: "List key platform features relevant to the user's plan and role.",
      parameters: {
        type: "object",
        properties: {
          topic: { type: "string", description: "Optional topic filter e.g. qr, billing, orders" },
        },
      },
    },
    {
      name: "search_items",
      description: "Search items in the active menu by name. Use for large menus. Set only_unavailable true to find hidden items.",
      parameters: {
        type: "object",
        properties: {
          menu_id: { type: "integer" },
          query: { type: "string" },
          only_unavailable: { type: "boolean" },
        },
      },
    },
    ...DIAGNOSTIC_TOOLS,
  ];

  if (perms.can_view_analytics && context?.activeMenu?.id) {
    tools.push({
      name: "get_analytics_summary",
      description: "Fetch existing AI analytics insights for the active menu. Use when user asks about performance.",
      parameters: {
        type: "object",
        properties: {
          menu_id: { type: "integer" },
          days: { type: "integer", description: "Default 30" },
        },
      },
    });
  }

  if (perms.can_edit_items) {
    tools.push({
      name: "update_item",
      description: "Propose updating a menu item name, price, or availability. Requires user confirmation.",
      parameters: {
        type: "object",
        properties: {
          menu_id: { type: "integer" },
          item_id: { type: "integer" },
          name: { type: "string" },
          price: { type: "number" },
          available: { type: "boolean" },
        },
        required: ["menu_id", "item_id"],
      },
    });
  }

  if (perms.can_create_items) {
    tools.push({
      name: "create_item",
      description: "Propose creating a new menu item. Requires user confirmation.",
      parameters: {
        type: "object",
        properties: {
          menu_id: { type: "integer" },
          name: { type: "string" },
          price: { type: "number" },
          category_id: { type: "integer" },
          category_name: { type: "string" },
          description: { type: "string" },
          available: { type: "boolean" },
        },
        required: ["menu_id", "name", "price"],
      },
    });
  }

  if (perms.can_toggle_orders) {
    tools.push({
      name: "toggle_accepting_orders",
      description: "Propose enabling or disabling order acceptance for a menu. Requires user confirmation.",
      parameters: {
        type: "object",
        properties: {
          menu_id: { type: "integer" },
          accepting_orders: { type: "boolean" },
        },
        required: ["menu_id", "accepting_orders"],
      },
    });
  }

  if (perms.can_change_template) {
    tools.push({
      name: "change_template",
      description: "Propose changing the menu template. Requires user confirmation and Pro plan for premium templates.",
      parameters: {
        type: "object",
        properties: {
          menu_id: { type: "integer" },
          template: { type: "string", description: "Template id e.g. fast-food-modern" },
        },
        required: ["menu_id", "template"],
      },
    });
  }

  return [{ functionDeclarations: tools }];
}

export function parseFunctionCall(part) {
  const fc = part?.functionCall;
  if (!fc?.name) return null;
  return {
    name: fc.name,
    args: fc.args || {},
  };
}

export function buildProposedAction(name, args, context, extras = {}) {
  const menuId = args.menu_id ?? context?.activeMenu?.id;

  if (name === "update_item") {
    const item =
      extras.matchedItem ||
      context?._searchCache?.find((i) => i.id === args.item_id);
    return {
      type: "update_item",
      menu_id: menuId,
      item_id: args.item_id,
      payload: {
        ...(args.name != null ? { name: args.name } : {}),
        ...(args.price != null ? { price: args.price } : {}),
        ...(args.available != null ? { available: args.available } : {}),
      },
      preview: {
        before: item ? { name: item.name, price: item.price, available: item.available } : null,
        after: {
          name: args.name ?? item?.name,
          price: args.price ?? item?.price,
          available: args.available ?? item?.available,
        },
      },
      label: "update_item",
    };
  }

  if (name === "create_item") {
    return {
      type: "create_item",
      menu_id: menuId,
      payload: {
        name: String(args.name || ""),
        price: Number(args.price) || 0,
        ...(args.category_id ? { category_id: args.category_id } : {}),
        ...(args.description ? { description: args.description } : {}),
        available: args.available !== false,
        ...(extras.resolvedCategoryId ? { category_id: extras.resolvedCategoryId } : {}),
      },
      preview: {
        before: null,
        after: {
          name: args.name,
          price: args.price,
          category: args.category_name || args.category_id || extras.resolvedCategoryName || "—",
          available: args.available !== false,
        },
      },
      label: "create_item",
    };
  }

  if (name === "toggle_accepting_orders") {
    const current = context?.activeMenu?.settings?.accepting_orders;
    return {
      type: "toggle_accepting_orders",
      menu_id: menuId,
      payload: { accepting_orders: Boolean(args.accepting_orders) },
      preview: {
        before: { accepting_orders: current },
        after: { accepting_orders: Boolean(args.accepting_orders) },
      },
      label: "toggle_accepting_orders",
    };
  }

  if (name === "change_template") {
    return {
      type: "change_template",
      menu_id: menuId,
      payload: { template: String(args.template || "") },
      preview: {
        before: { template: context?.activeMenu?.template },
        after: { template: String(args.template || "") },
      },
      label: "change_template",
    };
  }

  return null;
}
