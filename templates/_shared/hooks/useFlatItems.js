import { useMemo } from "react";

export function useFlatItems(categories) {
  return useMemo(() => {
    const out = [];
    for (const c of categories ?? []) {
      for (const it of c.items ?? []) {
        out.push({ ...it, id: String(it.id), categoryName: c.name });
      }
    }
    return out;
  }, [categories]);
}
