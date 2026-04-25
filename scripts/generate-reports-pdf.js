const fs = require("fs");
const path = require("path");
const { chromium } = require("@playwright/test");

function escapeHtml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function markdownToHtml(md) {
  const lines = md.split(/\r?\n/);
  const out = [];
  let inList = false;

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();

    if (!line.trim()) {
      if (inList) {
        out.push("</ul>");
        inList = false;
      }
      out.push("<p></p>");
      continue;
    }

    if (line.startsWith("### ")) {
      if (inList) {
        out.push("</ul>");
        inList = false;
      }
      out.push(`<h3>${escapeHtml(line.slice(4))}</h3>`);
      continue;
    }

    if (line.startsWith("## ")) {
      if (inList) {
        out.push("</ul>");
        inList = false;
      }
      out.push(`<h2>${escapeHtml(line.slice(3))}</h2>`);
      continue;
    }

    if (line.startsWith("# ")) {
      if (inList) {
        out.push("</ul>");
        inList = false;
      }
      out.push(`<h1>${escapeHtml(line.slice(2))}</h1>`);
      continue;
    }

    if (line.startsWith("- ")) {
      if (!inList) {
        out.push("<ul>");
        inList = true;
      }
      out.push(`<li>${escapeHtml(line.slice(2))}</li>`);
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      if (inList) {
        out.push("</ul>");
        inList = false;
      }
      out.push(`<p>${escapeHtml(line)}</p>`);
      continue;
    }

    if (inList) {
      out.push("</ul>");
      inList = false;
    }
    out.push(`<p>${escapeHtml(line)}</p>`);
  }

  if (inList) {
    out.push("</ul>");
  }

  return out.join("\n");
}

async function renderPdf(inputFile, outputFile) {
  const markdown = fs.readFileSync(inputFile, "utf8");
  const body = markdownToHtml(markdown);

  const html = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <style>
    body {
      font-family: "Segoe UI", Tahoma, Arial, sans-serif;
      direction: rtl;
      text-align: right;
      margin: 24px;
      color: #111;
      line-height: 1.7;
      font-size: 14px;
    }
    h1 { font-size: 24px; margin: 0 0 12px; }
    h2 { font-size: 19px; margin: 18px 0 8px; }
    h3 { font-size: 16px; margin: 14px 0 6px; }
    p { margin: 6px 0; }
    ul { margin: 8px 0 8px 0; padding-right: 20px; }
    li { margin: 4px 0; }
    code {
      background: #f1f1f1;
      padding: 1px 4px;
      border-radius: 4px;
      font-family: Consolas, monospace;
      direction: ltr;
      unicode-bidi: embed;
      display: inline-block;
    }
  </style>
</head>
<body>
${body}
</body>
</html>`;

  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: "networkidle" });
  await page.pdf({
    path: outputFile,
    format: "A4",
    printBackground: true,
    margin: { top: "16mm", right: "12mm", bottom: "16mm", left: "12mm" },
  });
  await browser.close();
}

async function main() {
  const root = process.cwd();
  const pairs = [
    ["PRODUCTION_REPORT_AR.md", "PRODUCTION_REPORT_AR.pdf"],
    ["USER_FLOW_REPORT_AR.md", "USER_FLOW_REPORT_AR.pdf"],
    ["ENDPOINT_REPORT_AR.md", "ENDPOINT_REPORT_AR.pdf"],
  ];

  for (const [src, out] of pairs) {
    await renderPdf(path.join(root, src), path.join(root, out));
    console.log(`Generated: ${out}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
