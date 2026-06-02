const fs = require("fs");
const path = require("path");

const registryPath = path.join(__dirname, "templates/registry.js");
let content = fs.readFileSync(registryPath, "utf-8");

const getCaps = (mode, expType, layoutType, layout, pages, sections) => `    editingMode: "${mode}",
    experienceType: "${expType}",
    layoutType: "${layoutType}",
    capabilities: { colors: true, branding: true, typography: true, pages: ${pages}, sections: ${sections}, layoutEditing: ${layout} },`;

const mapping = {
  "fast-food-modern": getCaps("full", "builder", "feed", true, true, true),
  "fast-food-modern": getCaps("full", "builder", "feed", true, true, true),
  "fast-food": getCaps("full", "builder", "feed", true, true, true),
  "cafe-modern": getCaps("limited", "brand", "feed", false, false, false),
  "dish-editorial": getCaps("limited", "editorial", "magazine", false, false, false),
  "pizza-italian": getCaps("limited", "brand", "feed", false, false, false),
  "bakery": getCaps("limited", "brand", "feed", false, false, false),
  "paper-flip-lite": getCaps("limited", "story", "story", false, false, false),
  "kids-family": getCaps("limited", "brand", "feed", false, false, false),
  "steakhouse-grill": getCaps("limited", "brand", "feed", false, false, false),
  "fine-dining": getCaps("limited", "brand", "feed", false, false, false),
  "luxury-elite": getCaps("limited", "brand", "feed", false, false, false),
  "clay-reveal": getCaps("custom", "app", "app", false, false, false),
  "futuristic": getCaps("custom", "app", "app", false, false, false),
  "social-story": getCaps("custom", "story", "story", false, false, false),
};

content = content.replace(/(id:\s*"([^"]+)",\n)(\s*editingMode:\s*"[^"]+",\n\s*experienceType:\s*"[^"]+",\n(?:\s*layoutType:\s*"[^"]+",\n)?\s*capabilities:\s*\{[^}]+\},)/g, (match, p1, id, oldCaps) => {
  if (mapping[id]) {
    return `${p1}${mapping[id]}`;
  }
  return match;
});

// For templates that haven't been mapped in the regex
content = content.replace(/(id:\s*"([^"]+)",\n)(\s*component:\s*[A-Za-z]+,)/g, (match, p1, id, p2) => {
  if (match.includes("editingMode")) return match; // skip if already has it
  const caps = mapping[id] || getCaps("limited", "brand", "feed", false, false, false);
  return `${p1}${caps}\n${p2}`;
});

fs.writeFileSync(registryPath, content, "utf-8");
console.log("Updated registry.js");
