import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { notFound } from "next/navigation";
import { getCropProblem, getProblem, problemPages } from "@/data/diseases";
import { breadcrumbJsonLd, fitDescription, fitTitle } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return problemPages.map((page) => ({ slug: page.slug }));
}

type SlugPage = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: SlugPage): Promise<Metadata> {
  const { slug } = await params;
  const problem = getProblem(slug);
  if (!problem) return {};
  const crops = problem.crops.map((crop) => crop.name).slice(0, 4).join(", ");
  // Several problems share a name (e.g. powdery mildew on different crop groups),
  // so name the affected crops to keep titles unique across disease pages and crop-problem pages.
  const names = problem.crops.map((crop) => crop.name);
  let hostLabel: string | undefined;
  if (names.length === 1) {
    hostLabel = names[0];
  } else if (names.length > 1 && names.join(" and ").length <= 30) {
    hostLabel = `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
  } else if (names.length > 1) {
    const slugWords = slug.split("-");
    const slugHost = problem.crops.find((crop) => slugWords.includes(crop.slug.split("-")[0]))?.name;
    hostLabel = slugHost ?? names[0];
  }
  const disambiguated =
    hostLabel && !problem.name.toLowerCase().includes(hostLabel.toLowerCase())
      ? `${problem.name} on ${hostLabel}`
      : problem.name;
  return {
    title: fitTitle(disambiguated, [": Signs and Organic Steps", " Signs & Organic Steps"]),
    description: fitDescription([
      problem.signs ? `${problem.name} on ${crops}: ${problem.signs}` : `${problem.name} on ${crops}`,
      problem.steps[0]?.text,
    ]),
    alternates: { canonical: `/plant-diseases/${problem.slug}/` },
  };
}

export default async function DiseasePage({ params }: SlugPage) {
  const { slug } = await params;
  const problem = getProblem(slug);
  if (!problem) notFound();

  const howTo = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: `Organic-first steps for ${problem.name}`,
    step: problem.steps.map((step, index) => ({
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
        { name: problem.name, path: `/plant-diseases/${problem.slug}/` },
      ]),
    ],
  };

  return (
    <article className="mx-auto grid max-w-6xl gap-10 px-5 py-14 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <div>
        <JsonLd data={jsonLdGraph} />
        <nav className="text-sm text-soil-900/60">
          <Link href="/plant-diseases/" className="hover:text-leaf-700">
            Plant diseases
          </Link>{" "}
          / {problem.name}
        </nav>
        <h1 className="mt-4 font-display text-4xl font-semibold text-leaf-900 md:text-5xl">{problem.name}</h1>
        <p className="mt-2 text-sm font-medium uppercase tracking-wider text-soil-900/50">{problem.kind}</p>
        <div className="mt-6 rounded-3xl border border-leaf-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-leaf-700">Quick answer</p>
          <p className="mt-2 text-lg">{problem.steps.map((step) => step.text).join(" ")}</p>
        </div>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold">Signs</h2>
          <p className="mt-3 text-soil-900/80">
            {problem.signs ?? "The crop card does not add a separate symptom sentence for this name."}
          </p>
          {problem.pathogen ? (
            <p className="mt-2 text-sm text-soil-900/60">Organism on the crop card: {problem.pathogen}.</p>
          ) : null}
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold">Crops that list it</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {problem.crops.map((crop) => (
              <li key={crop.slug}>
                <Link
                  href={
                    getCropProblem(problem.slug, crop.slug)
                      ? `/plant-diseases/${problem.slug}/${crop.slug}/`
                      : `/companion-planting/${crop.slug}/`
                  }
                  className="inline-block rounded-full bg-white px-4 py-2 text-sm font-semibold ring-1 ring-soil-100 hover:ring-leaf-500"
                >
                  {crop.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold">Organic-first steps</h2>
          <ol className="mt-4 space-y-3">
            {problem.steps.map((step, index) => (
              <li key={step.name} className="rounded-2xl bg-white p-4 ring-1 ring-soil-100">
                <p className="font-semibold">
                  {index + 1}. {step.name}
                </p>
                <p className="mt-1 text-sm text-soil-900/75">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {problem.products.length > 0 ? (
          <section className="mt-10">
            <h2 className="text-2xl font-semibold">Named products</h2>
            <ul className="mt-4 space-y-3">
              {problem.products.map((product) => (
                <li key={product.id} className="rounded-2xl bg-white p-4 ring-1 ring-soil-100">
                  <p className="font-semibold">{product.name}</p>
                  <p className="mt-1 text-sm text-soil-900/75">{product.use}</p>
                  <p className="mt-1 text-sm text-soil-900/60">{product.doNot}</p>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>

      <aside className="h-fit rounded-3xl bg-leaf-900 p-6 text-white lg:sticky lg:top-24">
        <p className="text-xs font-semibold uppercase tracking-wider text-sun-400">Pro</p>
        <h2 className="mt-2 font-display text-2xl font-semibold">Snap a photo with CropPlot</h2>
        <p className="mt-3 text-sm text-leaf-100">
          Photo diagnosis is part of Pro. The free app already includes a symptom checker for the 30 crops.
        </p>
        <Link
          href="/pricing/"
          className="mt-5 inline-block rounded-full bg-sun-400 px-5 py-2.5 text-sm font-semibold text-soil-900 hover:bg-white"
        >
          See Pro
        </Link>
      </aside>
    </article>
  );
}
