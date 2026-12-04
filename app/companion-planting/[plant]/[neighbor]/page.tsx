import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { notFound } from "next/navigation";
import { getPairing, pairings, pairPath, pairVerdict } from "@/data/pairs";
import { getCrop } from "@/lib/knowledge/crops";
import { breadcrumbJsonLd, fitDescription, fitTitle } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return pairings.map((pair) => ({ plant: pair.a, neighbor: pair.b }));
}

type PairParams = { params: Promise<{ plant: string; neighbor: string }> };

export async function generateMetadata({ params }: PairParams): Promise<Metadata> {
  const { plant, neighbor } = await params;
  const pair = getPairing(plant, neighbor);
  const left = getCrop(plant);
  const right = getCrop(neighbor);
  if (!pair || !left || !right || pair.a !== plant || pair.b !== neighbor) return {};
  const answer = pairVerdict(pair);
  return {
    title: fitTitle(
      `Can You Plant ${left.name} Next to ${right.name}?`,
      [" Companions"],
      `${left.name} Next to ${right.name}?`,
    ),
    description: fitDescription([
      answer,
      pair.notes[0]?.reason,
      `Sun and spacing for ${left.name.toLowerCase()} and ${right.name.toLowerCase()}.`,
    ]),
    alternates: { canonical: pairPath(pair.a, pair.b) },
  };
}

export default async function PairPage({ params }: PairParams) {
  const { plant, neighbor } = await params;
  const pair = getPairing(plant, neighbor);
  const left = getCrop(plant);
  const right = getCrop(neighbor);
  if (!pair || !left || !right || pair.a !== plant || pair.b !== neighbor) notFound();

  const answer = pairVerdict(pair);
  const faqs = [
    { q: `Can you plant ${left.name.toLowerCase()} next to ${right.name.toLowerCase()}?`, a: `${answer} ${pair.notes[0]?.reason ?? ""}`.trim() },
    ...pair.notes.slice(0, 2).map((note) => ({
      q: `Why does the ${getCrop(note.source)?.name.toLowerCase() ?? note.source} card say this?`,
      a: note.reason,
    })),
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
        { name: "Companion planting", path: "/companion-planting/" },
        { name: left.name, path: `/companion-planting/${left.slug}/` },
        { name: right.name, path: pairPath(left.slug, right.slug) },
      ]),
    ],
  };

  return (
    <article className="mx-auto max-w-3xl px-5 py-14">
      <JsonLd data={jsonLdGraph} />
      <nav className="text-sm text-soil-900/60">
        <Link href="/companion-planting/" className="hover:text-leaf-700">
          Companion Planting
        </Link>{" "}
        /{" "}
        <Link href={`/companion-planting/${left.slug}/`} className="hover:text-leaf-700">
          {left.name}
        </Link>{" "}
        / {right.name}
      </nav>
      <h1 className="mt-4 font-display text-4xl font-semibold leading-tight text-leaf-900 md:text-5xl">
        Can you plant {left.name.toLowerCase()} next to {right.name.toLowerCase()}?
      </h1>
      <div className="mt-6 rounded-3xl border border-leaf-200 bg-white p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-leaf-700">Quick answer</p>
        <p className="mt-2 text-lg">{answer}</p>
      </div>
      <ul className="mt-8 space-y-3">
        {pair.notes.map((note) => (
          <li
            key={`${note.source}-${note.tone}`}
            className={`rounded-2xl border-2 bg-white p-4 ${note.tone === "good" ? "border-leaf-500" : "border-red-400"}`}
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-soil-900/50">
              From the {getCrop(note.source)?.name} card
            </p>
            <p className="mt-2 text-soil-900/80">{note.reason}</p>
          </li>
        ))}
      </ul>
      <dl className="mt-8 grid gap-3 sm:grid-cols-2">
        {[left, right].map((crop) => (
          <div key={crop.slug} className="rounded-2xl bg-white p-4 ring-1 ring-soil-100">
            <dt className="font-semibold">
              <Link href={`/companion-planting/${crop.slug}/`} className="hover:underline">
                {crop.name}
              </Link>
            </dt>
            <dd className="mt-2 text-sm text-soil-900/75">Sun: {crop.sun}</dd>
            <dd className="mt-1 text-sm text-soil-900/75">Spacing: {crop.spacing}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
