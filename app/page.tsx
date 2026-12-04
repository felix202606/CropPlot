import type { Metadata } from "next";
import Link from "next/link";
import { CompareTable } from "@/components/CompareTable";
import { JsonLd } from "@/components/JsonLd";
import { DownloadBand } from "@/components/DownloadBand";
import { GuideHubs } from "@/components/GuideHubs";
import { HomeHero } from "@/components/HomeHero";
import { PhoneMockup } from "@/components/PhoneMockup";
import { Pricing } from "@/components/Pricing";
import { plants } from "@/lib/plants";
import { faqs, features, plans, site } from "@/lib/site";
import { organizationJsonLd, webPageJsonLd, webSiteJsonLd } from "@/lib/seo";

const priceValue = (price: string) => price.replace(/[^0-9.]/g, "");
const planById = (id: "free" | "monthly" | "annual") => plans.find((plan) => plan.id === id);

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    organizationJsonLd(),
    webSiteJsonLd(),
    webPageJsonLd({
      path: "/",
      name: `${site.name} — Smart Vegetable Garden Planner`,
      description: site.description,
    }),
    {
      "@type": "SoftwareApplication",
      "@id": `${site.url}/#app`,
      name: site.name,
      url: `${site.url}/`,
      operatingSystem: "iOS, Android",
      applicationCategory: "LifestyleApplication",
      description: site.description,
      publisher: { "@id": `${site.url}/#organization` },
      offers: (["free", "monthly", "annual"] as const)
        .map((id) => planById(id))
        .filter((plan) => plan !== undefined)
        .map((plan) => ({
          "@type": "Offer",
          price: priceValue(plan.price),
          priceCurrency: "USD",
          name: plan.id === "free" ? "Free" : `Pro (${plan.period.replace("per ", "")})`,
        })),
    },
    {
      "@type": "FAQPage",
      "@id": `${site.url}/#faq`,
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ],
};

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <JsonLd data={jsonLd} />

      <section className="relative overflow-hidden">
        <div className="absolute inset-x-0 top-0 -z-10 h-[38rem] bg-gradient-to-b from-leaf-100/70 to-transparent" />
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 py-16 md:grid-cols-2 md:py-24">
          <HomeHero />
          <PhoneMockup />
        </div>
      </section>

      <section id="features" className="scroll-mt-20 bg-white py-20">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-center font-display text-4xl font-semibold text-leaf-900">
            Everything your garden needs
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-center text-soil-900/70">
            Two beds and 30 crops are free. Pro adds more beds and a photo diagnosis.
          </p>
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div
                key={f.title}
                className="rounded-3xl border border-soil-100 bg-soil-50 p-6 transition hover:-translate-y-0.5 hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <span className="text-3xl">{f.icon}</span>
                  {f.pro && (
                    <span className="rounded-full bg-leaf-900 px-2.5 py-0.5 text-xs font-semibold text-sun-400">
                      PRO
                    </span>
                  )}
                </div>
                <h3 className="mt-4 text-lg font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm text-soil-900/70">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 md:grid-cols-2">
          <div className="rounded-3xl bg-white p-6 shadow-xl shadow-leaf-900/10 ring-1 ring-soil-100">
            <div className="flex items-center gap-3">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-soil-100 text-3xl">🍃</div>
              <div>
                <p className="text-xs text-soil-900/60">Diagnosis · 92% confidence</p>
                <p className="font-semibold">Tomato early blight</p>
              </div>
            </div>
            <ol className="mt-5 space-y-3 text-sm">
              <li className="rounded-xl bg-leaf-50 p-3">1. Remove and bin affected lower leaves.</li>
              <li className="rounded-xl bg-leaf-50 p-3">2. Mulch to stop soil splashing onto foliage.</li>
              <li className="rounded-xl bg-leaf-50 p-3">3. Apply an organic copper or Bacillus subtilis spray every 7–10 days.</li>
            </ol>
          </div>
          <div>
            <span className="text-sm font-semibold uppercase tracking-wider text-leaf-600">Pro</span>
            <h2 className="mt-2 font-display text-4xl font-semibold text-leaf-900">
              Snap a photo. Save the plant.
            </h2>
            <p className="mt-4 text-soil-900/75">
              Spotted yellow leaves, holes or powdery spots? Take a picture and CropPlot&apos;s
              photo diagnosis names the most likely problem, then gives an organic-first
              treatment plan. Photo diagnosis is part of Pro. The free app includes a symptom checker.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-center font-display text-4xl font-semibold text-leaf-900">How CropPlot compares</h2>
          <p className="mx-auto mt-4 mb-10 max-w-2xl text-center text-soil-900/70">
            The grid, the 30 crop cards, and photo diagnosis are in the app.
          </p>
          <CompareTable />
        </div>
      </section>

      <section id="pricing" className="scroll-mt-20 py-20">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-center font-display text-4xl font-semibold text-leaf-900">
            Simple pricing
          </h2>
          <p className="mx-auto mt-4 mb-14 max-w-xl text-center text-soil-900/70">
            Monthly is $9.99. Annual is $49.99.
          </p>
          <Pricing />
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-6xl px-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-4xl font-semibold text-leaf-900">
                30 crops
              </h2>
              <p className="mt-3 max-w-xl text-soil-900/70">
                The same vegetables, herbs and fruit as the CropPlot app, with the neighbours that help and the ones to keep apart.
              </p>
            </div>
            <Link href="/companion-planting/" className="font-semibold text-leaf-700 hover:underline">
              View all plants →
            </Link>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {plants.map((p) => (
              <Link
                key={p.slug}
                href={`/companion-planting/${p.slug}/`}
                className="rounded-2xl bg-white p-4 text-center ring-1 ring-soil-100 hover:ring-leaf-500"
              >
                <span className="text-3xl">{p.emoji}</span>
                <p className="mt-2 text-sm font-medium">{p.name}</p>
              </Link>
            ))}
          </div>
          <GuideHubs />
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="mx-auto max-w-3xl px-5">
          <h2 className="text-center font-display text-4xl font-semibold text-leaf-900">FAQ</h2>
          <div className="mt-10 divide-y divide-soil-100">
            {faqs.map((f) => (
              <details key={f.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between font-semibold">
                  {f.q}
                  <span className="text-leaf-600 transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-soil-900/70">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <DownloadBand />
    </>
  );
}
