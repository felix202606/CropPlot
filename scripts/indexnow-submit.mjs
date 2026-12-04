// IndexNow: tell Bing (and other IndexNow engines) about the site's URLs after a deploy.
//
// Usage (run ONLY after the site has been deployed, so the key file is live):
//   node scripts/indexnow-submit.mjs            # submit every URL in the live sitemap
//   node scripts/indexnow-submit.mjs --dry-run  # show what would be sent, send nothing
//   node scripts/indexnow-submit.mjs https://cropplot.com/about/   # submit specific URLs
//
// The key lives in indexnow.key and must match the file public/<key>.txt.

import fs from "node:fs";
import path from "node:path";

const HOST = "cropplot.com";
const SITEMAP_URL = `https://${HOST}/sitemap.xml`;
const ENDPOINT = "https://api.indexnow.org/indexnow";

const keyFile = path.join(process.cwd(), "indexnow.key");
const key = (process.env.INDEXNOW_KEY || fs.readFileSync(keyFile, "utf8").match(/INDEXNOW_KEY=(\S+)/)?.[1] || "").trim();
if (!/^[a-zA-Z0-9-]{8,128}$/.test(key)) {
  console.error("IndexNow key missing or invalid (indexnow.key).");
  process.exit(1);
}
const keyLocation = `https://${HOST}/${key}.txt`;

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const explicit = args.filter((a) => a.startsWith("https://"));

async function urlsFromSitemap() {
  const res = await fetch(SITEMAP_URL);
  if (!res.ok) throw new Error(`Could not fetch ${SITEMAP_URL}: HTTP ${res.status}`);
  const xml = await res.text();
  return [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].trim());
}

async function verifyKeyFile() {
  const res = await fetch(keyLocation);
  const body = res.ok ? (await res.text()).trim() : "";
  if (!res.ok || body !== key) {
    throw new Error(`Key file ${keyLocation} is not live or does not match (HTTP ${res.status}). Deploy first.`);
  }
}

const urlList = explicit.length ? explicit : await urlsFromSitemap();
const payload = { host: HOST, key, keyLocation, urlList };

console.log(`IndexNow: ${urlList.length} URLs for ${HOST}, key file ${keyLocation}`);
if (dryRun) {
  console.log(urlList.slice(0, 5).join("\n") + (urlList.length > 5 ? `\n... (${urlList.length - 5} more)` : ""));
  console.log("Dry run: nothing sent.");
  process.exit(0);
}

await verifyKeyFile();
const res = await fetch(ENDPOINT, {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify(payload),
});
console.log(`IndexNow response: HTTP ${res.status} ${res.statusText}`);
if (res.status !== 200 && res.status !== 202) {
  console.error(await res.text());
  process.exit(1);
}
