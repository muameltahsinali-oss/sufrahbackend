export function downloadMallAnalyticsCsv(data, mallName = "mall") {
  const rows = data?.restaurants_performance || [];
  const header = [
    "restaurant",
    "views",
    "orders",
    "discovery_clicks",
    "featured_clicks",
    "sponsored_clicks",
    "featured_promotion",
    "sponsored_promotion",
    "sponsored_bid_weight",
  ];
  const lines = [
    header.join(","),
    ...rows.map((r) =>
      [
        `"${String(r.name || "").replace(/"/g, '""')}"`,
        r.views ?? 0,
        r.orders ?? 0,
        r.discovery_clicks ?? 0,
        r.featured_clicks ?? 0,
        r.sponsored_clicks ?? 0,
        r.has_featured_promotion ? "yes" : "no",
        r.has_sponsored_promotion ? "yes" : "no",
        r.sponsored_bid_weight ?? 0,
      ].join(",")
    ),
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${mallName}-analytics.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
