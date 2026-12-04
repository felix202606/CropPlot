import type { MetadataRoute } from "next";
import { cropProblemPages, problemPages } from "@/data/diseases";
import { pairings } from "@/data/pairs";
import { stagePages } from "@/data/stages";
import { calendars } from "@/data/zones";
import { plants } from "@/lib/plants";
import { site } from "@/lib/site";

export const dynamic = "force-static";

// Date of the latest content update to the public guides. Update it when guide content changes,
// not on every deploy, so search engines can trust <lastmod>.
const CONTENT_UPDATED = "2026-11-26";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    "",
    "/pricing/",
    "/companion-planting/",
    "/planting-calendar/",
    "/plant-diseases/",
    "/growing/",
    "/privacy/",
    "/terms/",
    "/support/",
    "/about/",
  ];
  return [
    ...pages.map((page) => ({ url: `${site.url}${page || "/"}`, lastModified: page === "/about/" ? "2026-12-04" : CONTENT_UPDATED })),
    ...plants.map((plant) => ({ url: `${site.url}/companion-planting/${plant.slug}/`, lastModified: CONTENT_UPDATED })),
    ...calendars.map((place) => ({ url: `${site.url}/planting-calendar/${place.slug}/`, lastModified: CONTENT_UPDATED })),
    ...problemPages.map((problem) => ({ url: `${site.url}/plant-diseases/${problem.slug}/`, lastModified: CONTENT_UPDATED })),
    ...cropProblemPages.map((page) => ({
      url: `${site.url}/plant-diseases/${page.diseaseSlug}/${page.cropSlug}/`,
      lastModified: CONTENT_UPDATED,
    })),
    ...pairings.map((pair) => ({ url: `${site.url}/companion-planting/${pair.a}/${pair.b}/`, lastModified: CONTENT_UPDATED })),
    ...stagePages.map((page) => ({ url: `${site.url}/growing/${page.plant}/${page.stage}/`, lastModified: CONTENT_UPDATED })),
  ];
}
