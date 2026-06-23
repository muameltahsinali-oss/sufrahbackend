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
    tools.push(
      {
        name: "list_categories",
        description: "List categories in the active menu. Use before create_item or category changes.",
        parameters: {
          type: "object",
          properties: {
            menu_id: { type: "integer" },
          },
        },
      },
      {
        name: "update_item",
        description:
          "Propose updating a menu item name, price, description, availability, or category. Requires user confirmation.",
        parameters: {
          type: "object",
          properties: {
            menu_id: { type: "integer" },
            item_id: { type: "integer" },
            item_name: { type: "string", description: "Search by name if item_id unknown" },
            name: { type: "string" },
            price: { type: "number" },
            description: { type: "string" },
            available: { type: "boolean" },
            category_id: { type: "integer" },
            category_name: { type: "string" },
          },
          required: ["menu_id"],
        },
      },
      {
        name: "delete_item",
        description: "Propose deleting a menu item. Requires user confirmation. Use search_items if item_id unknown.",
        parameters: {
          type: "object",
          properties: {
            menu_id: { type: "integer" },
            item_id: { type: "integer" },
            item_name: { type: "string" },
          },
          required: ["menu_id"],
        },
      },
    );
  }

  if (perms.can_create_items) {
    tools.push({
      name: "create_item",
      description:
        "Propose creating a new menu item. Requires category_id or category_name. Requires user confirmation.",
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

  if (perms.can_manage_categories) {
    tools.push(
      {
        name: "create_category",
        description: "Propose creating a new menu category. Requires user confirmation.",
        parameters: {
          type: "object",
          properties: {
            menu_id: { type: "integer" },
            name: { type: "string" },
          },
          required: ["menu_id", "name"],
        },
      },
      {
        name: "update_category",
        description: "Propose renaming a menu category. Requires user confirmation.",
        parameters: {
          type: "object",
          properties: {
            menu_id: { type: "integer" },
            category_id: { type: "integer" },
            category_name: { type: "string", description: "Current category name if id unknown" },
            name: { type: "string" },
          },
          required: ["menu_id", "name"],
        },
      },
      {
        name: "delete_category",
        description:
          "Propose deleting an empty menu category. Fails if category has items. Requires user confirmation.",
        parameters: {
          type: "object",
          properties: {
            menu_id: { type: "integer" },
            category_id: { type: "integer" },
            category_name: { type: "string" },
          },
          required: ["menu_id"],
        },
      },
    );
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

  if (perms.can_create_menu_wizard) {
    tools.push(
      {
        name: "get_template_catalog",
        description:
          "Fetch published menu templates from the Experience Engine registry for the menu creation wizard. Use during template selection step.",
        parameters: {
          type: "object",
          properties: {
            business_type: {
              type: "string",
              description: "e.g. cafe, restaurant, fast_food, food_court",
            },
          },
        },
      },
      {
        name: "get_template_preview",
        description: "Get detailed preview metadata for one template id from the registry.",
        parameters: {
          type: "object",
          properties: {
            template_id: { type: "string" },
          },
          required: ["template_id"],
        },
      },
      {
        name: "create_menu_wizard",
        description:
          "Propose creating a complete new menu from wizard draft data. Requires user confirmation. Only for owner role.",
        parameters: {
          type: "object",
          properties: {
            name: { type: "string" },
            business_type: { type: "string" },
            template: { type: "string" },
            primary_color: { type: "string" },
            logo_url: { type: "string" },
            cover_url: { type: "string" },
            create_starter_categories: { type: "boolean" },
            categories: { type: "array", items: { type: "string" } },
            create_starter_items: { type: "boolean" },
            starter_items: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  price: { type: "number" },
                  category: { type: "string" },
                },
              },
            },
          },
          required: ["name", "business_type", "template"],
        },
      },
    );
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
    const itemId = args.item_id ?? item?.id;
    const payload = {
      ...(args.name != null ? { name: args.name } : {}),
      ...(args.price != null ? { price: args.price } : {}),
      ...(args.description != null ? { description: args.description } : {}),
      ...(args.available != null ? { available: args.available } : {}),
      ...(extras.resolvedCategoryId ? { category_id: extras.resolvedCategoryId } : {}),
    };
    return {
      type: "update_item",
      menu_id: menuId,
      item_id: itemId,
      payload,
      preview: {
        before: item
          ? {
              name: item.name,
              price: item.price,
              available: item.available,
              description: item.description,
              category: extras.beforeCategoryName ?? item.category_name,
            }
          : null,
        after: {
          name: args.name ?? item?.name,
          price: args.price ?? item?.price,
          available: args.available ?? item?.available,
          description: args.description ?? item?.description,
          category: extras.afterCategoryName ?? extras.beforeCategoryName ?? item?.category_name,
        },
      },
      label: "update_item",
    };
  }

  if (name === "delete_item") {
    const item =
      extras.matchedItem ||
      context?._searchCache?.find((i) => i.id === args.item_id);
    const itemId = args.item_id ?? item?.id;
    return {
      type: "delete_item",
      menu_id: menuId,
      item_id: itemId,
      payload: {},
      preview: {
        before: item ? { name: item.name, price: item.price } : { name: args.item_name || "—" },
        after: { deleted: true },
      },
      label: "delete_item",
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

  if (name === "create_category") {
    return {
      type: "create_category",
      menu_id: menuId,
      payload: { name: String(args.name || "").trim() },
      preview: {
        before: null,
        after: { name: String(args.name || "").trim() },
      },
      label: "create_category",
    };
  }

  if (name === "update_category") {
    const category = extras.matchedCategory;
    const categoryId = args.category_id ?? category?.id;
    return {
      type: "update_category",
      menu_id: menuId,
      category_id: categoryId,
      payload: { name: String(args.name || "").trim() },
      preview: {
        before: category ? { name: category.name } : { name: args.category_name || "—" },
        after: { name: String(args.name || "").trim() },
      },
      label: "update_category",
    };
  }

  if (name === "delete_category") {
    const category = extras.matchedCategory;
    const categoryId = args.category_id ?? category?.id;
    return {
      type: "delete_category",
      menu_id: menuId,
      category_id: categoryId,
      payload: {},
      preview: {
        before: category ? { name: category.name, items: extras.itemCount ?? 0 } : { name: args.category_name || "—" },
        after: { deleted: true },
      },
      label: "delete_category",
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

  if (name === "create_menu_wizard") {
    const draft = extras.wizardDraft || args;
    const categories = Array.isArray(draft.categories) ? draft.categories : [];
    const starterItems = Array.isArray(draft.starter_items) ? draft.starter_items : [];
    return {
      type: "create_menu_wizard",
      menu_id: null,
      payload: {
        name: String(draft.name || args.name || "").trim(),
        business_type: String(draft.business_type || args.business_type || ""),
        template: String(draft.template || args.template || ""),
        primary_color: draft.primary_color || args.primary_color || "",
        logo_url: draft.logo_url || args.logo_url || "",
        cover_url: draft.cover_url || args.cover_url || "",
        create_starter_categories: Boolean(draft.create_starter_categories ?? args.create_starter_categories),
        categories,
        create_starter_items: Boolean(draft.create_starter_items ?? args.create_starter_items),
        starter_items: starterItems,
      },
      preview: {
        before: null,
        after: extras.review || {
          name: draft.name || args.name,
          business_type: draft.business_type || args.business_type,
          template: draft.template || args.template,
          categories: categories.length,
          items: starterItems.length,
        },
      },
      label: "create_menu_wizard",
    };
  }

  return null;
}
