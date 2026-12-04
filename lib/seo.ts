import { site } from "@/lib/site";

export type Crumb = { name: string; path: string };

export function absoluteUrl(path: string) {
  if (/^https?:\/\//.test(path)) return path;
  return `${site.url}${path.startsWith("/") ? path : `/${path}`}`;
}

export function breadcrumbJsonLd(items: Crumb[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function webPageJsonLd({
  path,
  name,
  description,
  type = "WebPage",
}: {
  path: string;
  name: string;
  description?: string;
  type?: "WebPage" | "CollectionPage" | "AboutPage";
}) {
  const url = absoluteUrl(path);
  return {
    "@type": type,
    "@id": `${url}#webpage`,
    url,
    name,
    ...(description ? { description } : {}),
    isPartOf: { "@id": `${site.url}/#website` },
    publisher: { "@id": `${site.url}/#organization` },
    inLanguage: "en",
  };
}

export function organizationJsonLd() {
  return {
    "@type": "Organization",
    "@id": `${site.url}/#organization`,
    name: site.name,
    legalName: site.legalName,
    url: `${site.url}/`,
    logo: { "@type": "ImageObject", url: `${site.url}/logo.png` },
    email: site.email,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: site.email,
      url: `${site.url}/support/`,
    },
  };
}

export function webSiteJsonLd() {
  return {
    "@type": "WebSite",
    "@id": `${site.url}/#website`,
    name: site.name,
    url: `${site.url}/`,
    publisher: { "@id": `${site.url}/#organization` },
    inLanguage: "en",
  };
}

// SEO title helpers -------------------------------------------------------
const BRAND_SUFFIX = ` | ${site.name}`;

// Keeps "<title> | CropPlot" within ~60 characters by picking the first suffix that fits.
export function fitTitle(base: string, suffixes: string[] = [], fallback?: string) {
  const limit = 60 - BRAND_SUFFIX.length;
  for (const suffix of suffixes) {
    if (`${base}${suffix}`.length <= limit) return `${base}${suffix}`;
  }
  return fallback ?? base;
}

// Builds a meta description between ~70 and 160 characters from ordered sentence parts.
// With { keepTail: true }, a later part is always kept: earlier parts are dropped first so
// page-specific text (e.g. the crop name) is never lost.
export function fitDescription(
  parts: Array<string | undefined | null>,
  fallback = "",
  options: { keepTail?: boolean } = {},
) {
  const clean = parts
    .map((part) => (part ?? "").replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .map((part) => (/[.!?]$/.test(part) ? part : `${part}.`));
  if (options.keepTail && clean.length > 1) {
    const tail = clean[clean.length - 1];
    const head = clean.slice(0, -1);
    while (head.length && `${head.join(" ")} ${tail}`.length > 160) head.shift();
    return (head.length ? `${head.join(" ")} ${tail}` : tail).slice(0, 160);
  }
  let out = "";
  for (const part of clean) {
    const next = out ? `${out} ${part}` : part;
    if (next.length > 160) {
      if (out.length >= 70) break;
      // First part alone is too long: cut at a word boundary.
      const cut = next.slice(0, 157);
      out = `${cut.slice(0, cut.lastIndexOf(" "))}…`;
      break;
    }
    out = next;
  }
  return out || fallback;
}
