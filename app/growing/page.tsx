import { PageJsonLd } from "@/components/PageJsonLd";
import type { Metadata } from "next";
import Link from "next/link";
import { crops } from "@/lib/knowledge/crops";

export const metadata: Metadata = {
  title: "Vegetable Growth Stages",
  description:
    "What each of the 30 CropPlot crops looks like as a seedling, while flowering, and at harvest. Each stage uses the crop card description.",
  alternates: { canonical: "/growing/" },
};

export default function GrowingIndex() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-16">
      <PageJsonLd
        path="/growing/"
        name="Vegetable Growth Stages"
        description="What each of the 30 CropPlot crops looks like as a seedling, while flowering, and at harvest. Each stage uses the crop card description."
        type="CollectionPage"
        breadcrumbs={[{ name: "Home", path: "/" }, { name: "Growth stages", path: "/growing/" }]}
      />
      <h1 className="font-display text-5xl font-semibold text-leaf-900">Growth stages</h1>
      <p className="mt-4 max-w-2xl text-lg text-soil-900/75">
        See what each of the 30 CropPlot crops looks like at each stage, from seedling to harvest.
      </p>
      <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {crops.map((crop) => (
          <li key={crop.slug} className="rounded-3xl bg-white p-5 ring-1 ring-soil-100">
            <h2 className="text-lg font-semibold">
              <Link href={`/companion-planting/${crop.slug}/`} className="hover:underline">
                {crop.emoji} {crop.name}
              </Link>
            </h2>
            <ul className="mt-3 space-y-1 text-sm">
              {crop.stages.map((stage) => (
                <li key={stage.id}>
                  <Link href={`/growing/${crop.slug}/${stage.id}/`} className="font-medium text-leaf-700 hover:underline">
                    {stage.label}
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}
