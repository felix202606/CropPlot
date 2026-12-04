import { PageJsonLd } from "@/components/PageJsonLd";
import type { Metadata } from "next";
import Link from "next/link";
import { problemPages } from "@/data/diseases";

export const metadata: Metadata = {
  title: "Vegetable Diseases and Organic Steps",
  description:
    "Symptoms and organic-first steps for the diseases and pests on CropPlot's 30 crops. Steps come from the crop cards and named products.",
  alternates: { canonical: "/plant-diseases/" },
};

export default function DiseaseIndex() {
  const groups = [
    ["disease", "Diseases"],
    ["pest", "Pests"],
    ["cultural", "Watering and culture"],
  ] as const;
  return (
    <section className="mx-auto max-w-6xl px-5 py-16">
      <PageJsonLd
        path="/plant-diseases/"
        name="Vegetable Diseases and Organic Steps"
        description="Symptoms and organic-first steps for the diseases and pests on CropPlot's 30 crops. Steps come from the crop cards and named products."
        type="CollectionPage"
        breadcrumbs={[{ name: "Home", path: "/" }, { name: "Plant diseases", path: "/plant-diseases/" }]}
      />
      <h1 className="font-display text-5xl font-semibold text-leaf-900">Plant diseases and organic fixes</h1>
      <p className="mt-4 max-w-2xl text-lg text-soil-900/75">
        Each page is one problem from the 30-crop set. The steps are the crop-card actions and the products already
        linked to that problem.
      </p>
      {groups.map(([kind, title]) => (
        <section key={kind} className="mt-12">
          <h2 className="text-2xl font-semibold">{title}</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {problemPages
              .filter((page) => page.kind === kind)
              .map((page) => (
                <li key={page.slug}>
                  <Link
                    href={`/plant-diseases/${page.slug}/`}
                    className="block rounded-2xl bg-white p-4 ring-1 ring-soil-100 hover:ring-leaf-500"
                  >
                    <span className="font-semibold">{page.name}</span>
                    <span className="mt-1 block text-sm text-soil-900/60">
                      {page.crops.map((crop) => crop.name).slice(0, 3).join(", ")}
                    </span>
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </section>
  );
}
