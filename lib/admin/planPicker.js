/**
 * Admin / rep helpers: pick a sensible default paid plan in <select> UIs.
 * @param {Array<Record<string, unknown>>} plans
 * @returns {string} Backend plan id as string, or "" if none.
 */
export function pickPreferredPaidPlanId(plans) {
  if (!Array.isArray(plans) || plans.length === 0) return "";

  const list = plans.filter((p) => p?.is_active !== false);
  const source = list.length ? list : plans;

  const isProLike = (p) => {
    const code = String(p.code ?? p.slug ?? "").toLowerCase();
    const name = String(p.name ?? "").toLowerCase();
    return code === "pro" || /\bpro\b/i.test(name) || name.includes("pro");
  };

  const pro = source.find(isProLike);
  if (pro != null) return String(pro.id);

  const isFreeLike = (p) => {
    const code = String(p.code ?? p.slug ?? "").toLowerCase();
    const name = String(p.name ?? "").toLowerCase();
    return (
      /\bfree\b/i.test(name) ||
      /\bstarter\b/i.test(name) ||
      name.includes("مجان") ||
      name.includes("بداية") ||
      code === "free"
    );
  };

  const paid = source.filter((p) => !isFreeLike(p));
  if (paid.length === 1) return String(paid[0].id);
  if (paid.length > 1) {
    const sorted = [...paid].sort((a, b) => {
      const ac = Number(a.amount_cents ?? a.price_cents ?? 0);
      const bc = Number(b.amount_cents ?? b.price_cents ?? 0);
      return bc - ac;
    });
    return String(sorted[0].id);
  }

  if (source.length === 2) {
    const nonFree = source.find((p) => !isFreeLike(p));
    if (nonFree) return String(nonFree.id);
  }

  return source.length ? String(source[source.length - 1].id) : "";
}
