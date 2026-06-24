/** Breaks menuStore ↔ menuContext import cycle; menuContext registers the resolver at init. */

let getActiveMenuIdImpl = () => null;

export function setActiveMenuIdResolver(fn) {
  getActiveMenuIdImpl = typeof fn === "function" ? fn : () => null;
}

export function getActiveMenuId() {
  try {
    return getActiveMenuIdImpl();
  } catch {
    return null;
  }
}
