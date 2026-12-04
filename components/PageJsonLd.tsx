import { JsonLd } from "@/components/JsonLd";
import { breadcrumbJsonLd, webPageJsonLd, type Crumb } from "@/lib/seo";

// WebPage (or CollectionPage) + BreadcrumbList for pages that have no other structured data.
export function PageJsonLd({
  path,
  name,
  description,
  breadcrumbs,
  type = "WebPage",
}: {
  path: string;
  name: string;
  description?: string;
  breadcrumbs: Crumb[];
  type?: "WebPage" | "CollectionPage";
}) {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@graph": [webPageJsonLd({ path, name, description, type }), breadcrumbJsonLd(breadcrumbs)],
      }}
    />
  );
}
