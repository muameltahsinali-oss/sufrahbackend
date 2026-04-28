export function initials(name) {
  const s = String(name || "").trim();
  return (s[0] || "M").toUpperCase();
}
