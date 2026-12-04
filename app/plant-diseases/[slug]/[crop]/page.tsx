import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { notFound } from "next/navigation";
import { cropProblemPages, getCropProblem } from "@/data/diseases";
import { breadcrumbJsonLd, fitDescription, fitTitle } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return cropProblemPages.map((page) => ({ slug: page.diseaseSlug, crop: page.cropSlug }));
}

type CropProblemParams = { params: Promise<{ slug: string; crop: string }> };

export async function generateMetadata({ params }: CropProblemParams): Promise<Metadata> {
  const { slug, crop } = await params;
  const page = getCropProblem(slug, crop);
  if (!page) return {};
  return {
    title: fitTitle(page.title, [" (Signs & Organic Steps)", ": Signs and Organic Steps"]),
    description: fitDescription([
      page.signs,
      page.steps[0] ? `Organic-first step: ${page.steps[0].text}` : undefined,
    ]),
    alternates: { canonical: `/plant-diseases/${page.diseaseSlug}/${page.cropSlug}/` },
  };
}

export default async function CropProblemPage({ params }: CropProblemParams) {
  const { slug, crop } = await params;
  const page = getCropProblem(slug, crop);
  if (!page) notFound();
  const howTo = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: `Organic-first steps for ${page.title}`,
    step: page.steps.map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: step.name,
      text: step.text,
    })),
  };

  const howToBody = Object.fromEntries(Object.entries(howTo).filter(([key]) => key !== "@context"));
  const jsonLdGraph = {
    "@context": "https://schema.org",
    "@graph": [
      howToBody,
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Plant diseases", path: "/plant-diseases/" },
        { name: page.problemName, path: `/plant-diseases/${page.diseaseSlug}/` },
        { name: page.cropName, path: `/plant-diseases/${page.diseaseSlug}/${page.cropSlug}/` },
      ]),
    ],
  };

  return (
    <article className="mx-auto max-w-3xl px-5 py-14">
      <JsonLd data={jsonLdGraph} />
      <nav className="text-sm text-soil-900/60">
        <Link href="/plant-diseases/" className="hover:text-leaf-700">
          Plant diseases
        </Link>{" "}
        /{" "}
        <Link href={`/plant-diseases/${page.diseaseSlug}/`} className="hover:text-leaf-700">
          {page.problemName}
        </Link>{" "}
        / {page.cropName}
      </nav>
      <h1 className="mt-4 font-display text-4xl font-semibold leading-tight text-leaf-900 md:text-5xl">{page.title}</h1>
      <div className="mt-6 rounded-3xl border border-leaf-200 bg-white p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-leaf-700">Quick answer</p>
        <p className="mt-2 text-lg">{page.steps.map((step) => step.text).join(" ")}</p>
      </div>
      <section className="mt-10">
        <h2 className="text-2xl font-semibold">Signs on {page.cropName.toLowerCase()}</h2>
        <p className="mt-3 text-soil-900/80">{page.signs}</p>
      </section>
      <section className="mt-10">
        <h2 className="text-2xl font-semibold">Organic-first steps</h2>
        <ol className="mt-4 space-y-3">
          {page.steps.map((step, index) => (
            <li key={`${step.name}-${index}`} className="rounded-2xl bg-white p-4 ring-1 ring-soil-100">
              <p className="font-semibold">
                {index + 1}. {step.name}
              </p>
              <p className="mt-1 text-sm text-soil-900/75">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>
      <p className="mt-8 text-sm">
        <Link href={`/companion-planting/${page.cropSlug}/`} className="font-semibold text-leaf-700 hover:underline">
          {page.cropName} companion guide
        </Link>
      </p>
    </article>
  );
}
