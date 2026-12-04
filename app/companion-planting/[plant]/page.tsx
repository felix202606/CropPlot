import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { notFound } from "next/navigation";
import { companionFaqs, guideFor, quickAnswer } from "@/data/crops";
import { breadcrumbJsonLd, fitDescription, fitTitle } from "@/lib/seo";
import { problemHref } from "@/data/diseases";
import { pairPath } from "@/data/pairs";
import { SOWING_DISCLAIMER, sowingFor } from "@/data/sowing";
import { getPlant, plants, type Relation } from "@/lib/plants";

export const dynamicParams = false;

export function generateStaticParams() {
  return plants.map((plant) => ({ plant: plant.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/companion-planting/[plant]">): Promise<Metadata> {
  const { plant: slug } = await params;
  const plant = getPlant(slug);
  if (!plant) return {};
  const answer = quickAnswer(plant);
  return {
    title: fitTitle(`${plant.name} Companion Planting`, [": Best Neighbors & What to Avoid", " Guide"]),
    description: fitDescription([
      `${plant.name} companion planting.`,
      answer.startsWith("No ") ? "Spacing, sun, water and days to harvest." : answer,
      "Includes growth stages and common problems.",
    ]),
    alternates: { canonical: `/companion-planting/${plant.slug}/` },
  };
}

function RelationCards({
  plant,
  items,
  tone,
}: {
  plant: string;
  items: Relation[];
  tone: "good" | "avoid";
}) {
  if (items.length === 0) {
    return (
      <p className="text-sm text-soil-900/60">
        {tone === "good" ? "No shared-bed companions." : "No common bad neighbours."}
      </p>
    );
  }
  return (
    <ul className="space-y-3">
      {items.map((item) => {
        const other = getPlant(item.slug);
        return (
          <li
            key={item.slug}
            className={`rounded-2xl border-2 bg-white p-4 ${
              tone === "good" ? "border-leaf-500" : "border-red-400"
            }`}
          >
            <Link href={`/companion-planting/${item.slug}/`} className="font-semibold hover:underline">
              {other?.emoji} {other?.name ?? item.slug}
            </Link>
            <p className="mt-1 text-sm text-soil-900/75">{item.reason}</p>
            <Link href={pairPath(plant, item.slug)} className="mt-2 inline-block text-sm font-semibold text-leaf-700 hover:underline">
              Can they share a bed?
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export default async function PlantPage({ params }: PageProps<"/companion-planting/[plant]">) {
  const { plant: slug } = await params;
  const plant = getPlant(slug);
  if (!plant) notFound();

  const guide = guideFor(plant.slug);
  const answer = quickAnswer(plant);
  const sowing = sowingFor(plant.slug);
  const lowerName = plant.name.toLowerCase();
  const sowingFaq = sowing
    ? {
        q: `When should you plant ${lowerName}?`,
        a: `Northern Hemisphere (temperate): ${sowing.north} Southern Hemisphere (temperate): ${sowing.south}${
          sowing.note ? ` ${sowing.note}` : ""
        } ${SOWING_DISCLAIMER}`,
      }
    : null;
  const faqs = [...companionFaqs(plant), ...(sowingFaq ? [sowingFaq] : [])];
  const facts = [
    ["Spacing", plant.spacing],
    ["Sun", plant.sun],
    ["Water", plant.water],
    ["Days to harvest", plant.daysToHarvest],
    ["Season", guide?.season ?? ""],
    ["Germination", guide?.germination ?? ""],
  ].filter(([, value]) => value);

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
        { name: "Companion planting", path: "/companion-planting/" },
        { name: plant.name, path: `/companion-planting/${plant.slug}/` },
      ]),
    ],
  };

  return (
    <article className="mx-auto max-w-4xl px-5 py-14">
      <JsonLd data={jsonLdGraph} />
      <nav className="text-sm text-soil-900/60">
        <Link href="/companion-planting/" className="hover:text-leaf-700">
          Companion Planting
        </Link>{" "}
        / {plant.name}
      </nav>
      <p className="mt-4 text-4xl" aria-hidden>
        {plant.emoji}
      </p>
      <h1 className="mt-3 font-display text-4xl font-semibold leading-tight text-leaf-900 md:text-5xl">
        {plant.name} Companion Planting Guide: Best Neighbors & What to Avoid
      </h1>
      <p className="mt-2 text-sm font-medium text-soil-900/60">{plant.family}</p>

      <div className="mt-6 rounded-3xl border border-leaf-200 bg-white p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-leaf-700">Quick answer</p>
        <p className="mt-2 text-lg text-soil-900">{answer}</p>
      </div>

      <p className="mt-6 text-lg text-soil-900/75">{plant.intro}</p>
      {plant.warning ? (
        <p className="mt-4 rounded-2xl bg-sun-400/40 px-4 py-3 text-sm font-medium text-soil-900">{plant.warning}</p>
      ) : null}

      <section className="mt-10">
        <h2 className="mb-4 text-2xl font-semibold text-leaf-900">Planting details</h2>
        <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-soil-100">
          <table className="w-full text-left text-sm">
            <tbody>
              {facts.map(([label, value]) => (
                <tr key={label} className="border-b border-soil-100 last:border-0">
                  <th className="w-40 px-4 py-3 font-semibold">{label}</th>
                  <td className="px-4 py-3 text-soil-900/80">{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {sowing ? (
        <section className="mt-10" id="when-to-plant">
          <h2 className="mb-4 text-2xl font-semibold text-leaf-900">When to plant {lowerName}</h2>
          <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-soil-100">
            <table className="w-full text-left text-sm">
              <tbody>
                <tr className="border-b border-soil-100">
                  <th className="w-56 px-4 py-3 font-semibold">Northern Hemisphere (temperate)</th>
                  <td className="px-4 py-3 text-soil-900/80">{sowing.north}</td>
                </tr>
                <tr className="border-b border-soil-100">
                  <th className="w-56 px-4 py-3 font-semibold">Southern Hemisphere (temperate)</th>
                  <td className="px-4 py-3 text-soil-900/80">{sowing.south}</td>
                </tr>
              </tbody>
            </table>
          </div>
          {sowing.note ? <p className="mt-3 text-sm text-soil-900/75">{sowing.note}</p> : null}
          <p className="mt-3 text-xs text-soil-900/60">{SOWING_DISCLAIMER}</p>
        </section>
      ) : null}

      <div className="mt-12 grid gap-10 md:grid-cols-2">
        <section>
          <h2 className="mb-4 text-2xl font-semibold text-leaf-700">Best companions</h2>
          <RelationCards plant={plant.slug} items={plant.good} tone="good" />
        </section>
        <section>
          <h2 className="mb-4 text-2xl font-semibold text-red-700">Avoid planting near</h2>
          <RelationCards plant={plant.slug} items={plant.avoid} tone="avoid" />
        </section>
      </div>

      <section className="mt-12">
        <h2 className="mb-4 text-2xl font-semibold text-leaf-900">How to read the plant</h2>
        <ul className="space-y-3">
          {plant.stages.map((stage) => (
            <li key={stage.id} className="rounded-2xl bg-white p-4 ring-1 ring-soil-100">
              <p className="font-semibold">
                <Link href={`/growing/${plant.slug}/${stage.id}/`} className="hover:underline">
                  {stage.label}
                </Link>
              </p>
              <p className="mt-1 text-sm text-soil-900/75">{stage.look}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="mb-4 text-2xl font-semibold text-leaf-900">Common problems</h2>
        <ul className="space-y-3">
          {plant.issues.map((issue) => {
            const href = problemHref(plant.slug, issue.name);
            return (
              <li key={issue.name} className="rounded-2xl bg-white p-4 ring-1 ring-soil-100">
                <p className="font-semibold">
                  {href ? (
                    <Link href={href} className="hover:underline">
                      {issue.name}
                    </Link>
                  ) : (
                    issue.name
                  )}{" "}
                  <span className="text-xs font-medium uppercase tracking-wider text-soil-900/50">{issue.kind}</span>
                </p>
                <p className="mt-1 text-sm text-soil-900/75">{issue.look}</p>
                <p className="mt-2 text-sm text-leaf-800">{issue.omri}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="mb-4 text-2xl font-semibold text-leaf-900">Questions</h2>
        <div className="divide-y divide-soil-100 rounded-3xl bg-white px-5 ring-1 ring-soil-100">
          {faqs.map((faq) => (
            <details key={faq.q} className="group py-4">
              <summary className="cursor-pointer list-none font-semibold">{faq.q}</summary>
              <p className="mt-2 text-sm text-soil-900/75">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>

      <aside className="mt-14 rounded-3xl bg-leaf-900 p-8 text-white">
        <h2 className="font-display text-2xl font-semibold">Lay this out on a bed</h2>
        <p className="mt-2 text-leaf-100">
          The free garden includes two beds and the companion grid for {plant.name.toLowerCase()}. Pro adds more beds
          and photo diagnosis.
        </p>
        <Link
          href="/#download"
          className="mt-5 inline-block rounded-full bg-sun-400 px-5 py-2.5 font-semibold text-soil-900 hover:bg-white"
        >
          Get CropPlot
        </Link>
      </aside>
    </article>
  );
}
