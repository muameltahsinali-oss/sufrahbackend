function escapeCsvCell(value) {
  const text = String(value ?? "");
  if (/[",\n\r]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

/**
 * Build a CSV string matching the import format (+ category_image).
 * @param {{ categories: Array, items: Array, categoryById: Map }} payload
 */
export function buildMenuCsv({ categories, items, categoryById }) {
  const header = "category,category_image,name,description,contents,price,compare_at_price,image,available";
  const rows = (items ?? []).map((item) => {
    const category = categoryById?.get?.(item.categoryId);
    return [
      category?.name ?? "",
      category?.imageUrl ?? "",
      item.name ?? "",
      item.description ?? "",
      item.contents ?? "",
      item.price ?? "",
      item.compareAtPrice ?? "",
      item.imageUrl ?? "",
      item.available === false ? "false" : "true",
    ]
      .map(escapeCsvCell)
      .join(",");
  });

  return [header, ...rows].join("\n");
}

export function downloadTextFile({ content, filename, mimeType = "text/csv;charset=utf-8;" }) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.setAttribute("download", filename);
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export function downloadMenuCsv(payload, filename = "menu-export.csv") {
  downloadTextFile({
    content: buildMenuCsv(payload),
    filename,
  });
}
