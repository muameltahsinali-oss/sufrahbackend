import { getTemplateEntry, resolveTemplateId } from "./registry";

/**
 * Resolve a template id (alias-aware) to its React component.
 * Always returns a component; falls back to the default template entry.
 * @param {string|null|undefined} templateName
 */
export function getTemplateComponent(templateName) {
  return getTemplateEntry(templateName).component;
}

export { resolveTemplateId };
