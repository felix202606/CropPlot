// Generates public/llms.txt from the built sitemap and page titles.
// Run after a build:  npx next build --webpack && node scripts/generate-llms.mjs
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const outDir = path.join(root, "out");
const site = "https://cropplot.com";

const sitemap = fs.readFileSync(path.join(outDir, "sitemap.xml"), "utf8");
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);

function decode(s) {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function pageInfo(url) {
  const p = url.replace(site, "");
  const file = path.join(outDir, p, "index.html");
  const html = fs.readFileSync(file, "utf8");
  const title = decode((html.match(/<title>(.*?)<\/title>/s) || [, ""])[1]).replace(/\s*\|\s*CropPlot\s*$/, "").trim();
  const description = decode((html.match(/<meta name="description" content="([^"]*)"/) || [, ""])[1]).trim();
  return { path: p || "/", url, title, description };
}

const pages = urls.map(pageInfo);
const pick = (fn) => pages.filter((p) => fn(p.path.split("/").filter(Boolean), p.path));

const sections = [
  {
    heading: "Product and company",
    intro: "What CropPlot is, what it costs, who operates it, and how to get help.",
    items: pick((parts) => parts.length <= 1 && !["companion-planting", "planting-calendar", "plant-diseases", "growing"].includes(parts[0] ?? "")),
  },
  {
    heading: "Guide indexes",
    intro: "Hubs that link to every guide in each topic.",
    items: pick((parts) => parts.length === 1 && ["companion-planting", "planting-calendar", "plant-diseases", "growing"].includes(parts[0])),
  },
  {
    heading: "Companion planting by crop",
    intro: "One guide per crop: best neighbours, plants to keep apart, spacing, sun and water.",
    items: pick((parts) => parts[0] === "companion-planting" && parts.length === 2),
  },
  {
    heading: "Companion planting pairs",
    intro: "Whether two specific crops can share a bed, with the reason from each crop card.",
    items: pick((parts) => parts[0] === "companion-planting" && parts.length === 3),
  },
  {
    heading: "Growth stages",
    intro: "What each crop looks like at each growth stage and what to check.",
    items: pick((parts) => parts[0] === "growing" && parts.length === 3),
  },
  {
    heading: "Planting calendars by USDA zone and city",
    intro: "Crops grouped by growing season (warm, cool or mild) for each USDA zone and city.",
    items: pick((parts) => parts[0] === "planting-calendar" && parts.length === 2),
  },
  {
    heading: "Plant diseases and pests",
    intro: "Signs and organic-first steps for diseases, pests and growing problems.",
    items: pick((parts) => parts[0] === "plant-diseases" && parts.length === 2),
  },
  {
    heading: "Plant diseases and pests on a specific crop",
    intro: "The same problem as it shows up on one crop, with the signs from that crop card.",
    items: pick((parts) => parts[0] === "plant-diseases" && parts.length === 3),
  },
];

const listed = sections.reduce((n, s) => n + s.items.length, 0);
if (listed !== pages.length) {
  throw new Error(`llms.txt would list ${listed} of ${pages.length} sitemap URLs`);
}

const indexDescriptions = {
  "/": "CropPlot homepage: the vegetable garden planner app for iPhone and Android, with bed plans, crop guides, companion planting and photo diagnosis.",
};

const lines = [];
lines.push("# CropPlot");
lines.push("");
lines.push(
  "> CropPlot is a vegetable garden planner app for iPhone and Android. Plan garden beds, follow guides for 30 crops, use companion-planting layouts, get watering reminders and a harvest countdown, and identify plant problems from photos with Pro. Pro is $9.99 per month or $49.99 per year and is bought in the App Store or Google Play.",
);
lines.push("");
lines.push(`CropPlot is operated by SPARK X TECHNOLOGY SDN. BHD. Website: ${site}/. Support: support@cropplot.com.`);
lines.push("");
lines.push("## Pricing");
lines.push("");
lines.push("- Free: $0. Two beds and the 30 crops.");
lines.push("- Monthly Pro: $9.99 USD, renews each month.");
lines.push("- Annual Pro: $49.99 USD, renews each year.");
lines.push("- Pro subscriptions are bought in the App Store or Google Play; website checkout is not open yet.");
lines.push("");
lines.push(`This file lists all ${pages.length} public pages in the sitemap (${site}/sitemap.xml).`);
lines.push("");

for (const section of sections) {
  if (section.items.length === 0) continue;
  lines.push(`## ${section.heading}`);
  lines.push("");
  lines.push(`${section.intro} (${section.items.length} pages)`);
  lines.push("");
  for (const item of section.items) {
    const title = item.title || item.path;
    let desc = indexDescriptions[item.path] ?? item.description;
  desc = desc.replace(/\bBHD\.\./g, "BHD.").replace(/\s*…$/, "").trim();
    lines.push(`- [${title}](${item.url})${desc ? `: ${desc}` : ""}`);
  }
  lines.push("");
}

fs.writeFileSync(path.join(root, "public", "llms.txt"), lines.join("\n"));
// next build copies public/ into out/ before this script runs, so update the built copy too.
if (fs.existsSync(outDir)) fs.writeFileSync(path.join(outDir, "llms.txt"), lines.join("\n"));
console.log(`public/llms.txt written: ${listed} pages`);
