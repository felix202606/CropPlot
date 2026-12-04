import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { notFound } from "next/navigation";
import { guideFor } from "@/data/crops";
import { getStagePage, stagePages } from "@/data/stages";
import { getCrop } from "@/lib/knowledge/crops";
import { breadcrumbJsonLd, fitDescription } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return stagePages.map((page) => ({ plant: page.plant, stage: page.stage }));
}

type StageParams = { params: Promise<{ plant: string; stage: string }> };

export async function generateMetadata({ params }: StageParams): Promise<Metadata> {
  const { plant, stage } = await params;
  const page = getStagePage(plant, stage);
  if (!page) return {};
  return {
    title: `${page.cropName} ${page.current.label}: What It Looks Like`,
    description: fitDescription([
      page.current.look,
      `Sun, water, season and harvest details for ${page.cropName.toLowerCase()} in the CropPlot vegetable garden planner.`,
    ]),
    alternates: { canonical: `/growing/${page.plant}/${page.stage}/` },
  };
}

export default async function StagePage({ params }: StageParams) {
  const { plant, stage } = await params;
  const page = getStagePage(plant, stage);
  const crop = getCrop(plant);
  if (!page || !crop) notFound();
  const guide = guideFor(crop.slug);
  const faqs = [
    { q: `What does a ${crop.name.toLowerCase()} ${page.current.label.toLowerCase()} look like?`, a: page.current.look },
    {
      q: `What comes after the ${page.current.label.toLowerCase()} stage?`,
      a: page.next
        ? `${page.next.label}. ${page.next.look}`
        : `${page.current.label} is the last stage on the ${crop.name.toLowerCase()} card.`,
    },
  ];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  };

  const jsonLdBody = Object.fromEntries(Object.entries(jsonLd).filter(([key]) => key !== "@context"));
  const jsonLdGraph = {
    "@context": "https://schema.org",
    "@graph": [
      jsonLdBody,
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Growth stages", path: "/growing/" },
        { name: crop.name, path: `/companion-planting/${crop.slug}/` },
        { name: page.current.label, path: `/growing/${crop.slug}/${page.current.id}/` },
      ]),
    ],
  };

  return (
    <article className="mx-auto max-w-3xl px-5 py-14">
      <JsonLd data={jsonLdGraph} />
      <nav className="text-sm text-soil-900/60">
        <Link href="/growing/" className="hover:text-leaf-700">
          Growth stages
        </Link>{" "}
        /{" "}
        <Link href={`/companion-planting/${crop.slug}/`} className="hover:text-leaf-700">
          {crop.name}
        </Link>{" "}
        / {page.current.label}
      </nav>
      <h1 className="mt-4 font-display text-4xl font-semibold leading-tight text-leaf-900 md:text-5xl">
        {crop.name} {page.current.label.toLowerCase()}: what it looks like
      </h1>
      <div className="mt-6 rounded-3xl border border-leaf-200 bg-white p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-leaf-700">Quick answer</p>
        <p className="mt-2 text-lg">{page.current.look}</p>
      </div>
      <dl className="mt-8 grid gap-3 sm:grid-cols-2">
        {[
          ["Sun", crop.sun],
          ["Water", crop.water],
          ["Harvest", crop.daysToHarvest],
          ["Season", guide?.season ?? ""],
        ]
          .filter(([, value]) => value)
          .map(([label, value]) => (
            <div key={label} className="rounded-2xl bg-white p-4 ring-1 ring-soil-100">
              <dt className="text-xs font-semibold uppercase tracking-wider text-soil-900/50">{label}</dt>
              <dd className="mt-1 text-sm">{value}</dd>
            </div>
          ))}
      </dl>
      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {page.previous ? (
          <Link href={`/growing/${crop.slug}/${page.previous.id}/`} className="rounded-2xl bg-white p-4 ring-1 ring-soil-100 hover:ring-leaf-500">
            <p className="text-xs font-semibold uppercase tracking-wider text-soil-900/50">Previous</p>
            <p className="mt-1 font-semibold">{page.previous.label}</p>
          </Link>
        ) : null}
        {page.next ? (
          <Link href={`/growing/${crop.slug}/${page.next.id}/`} className="rounded-2xl bg-white p-4 ring-1 ring-soil-100 hover:ring-leaf-500">
            <p className="text-xs font-semibold uppercase tracking-wider text-soil-900/50">Next</p>
            <p className="mt-1 font-semibold">{page.next.label}</p>
          </Link>
        ) : null}
      </div>
    </article>
  );
}
