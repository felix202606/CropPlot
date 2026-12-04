import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: `CropPlot is a vegetable garden planner app for iPhone and Android, operated by ${site.legalName.replace(/\.$/, "")}.`,
  alternates: { canonical: "/about/" },
};

const aboutJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "AboutPage",
      "@id": `${site.url}/about/#webpage`,
      url: `${site.url}/about/`,
      name: `About ${site.name}`,
      isPartOf: { "@id": `${site.url}/#website` },
      about: { "@id": `${site.url}/#organization` },
      inLanguage: "en",
    },
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "About", path: "/about/" },
    ]),
  ],
};

export default function AboutPage() {
  return (
    <>
      <JsonLd data={aboutJsonLd} />
      <LegalPage title={`About ${site.name}`} updated="December 4, 2026">
        <p>
          {site.name} is a vegetable garden planner app for iPhone and Android. It helps home
          gardeners lay out garden beds, see which crops grow well together, keep watering reminders
          and a harvest countdown, and identify plant problems with a symptom checker or photo
          diagnosis.
        </p>

        <h2>Who operates {site.name}</h2>
        <p>
          {site.name} is operated by {site.legalName}, the company behind the {site.name} apps and
          this website, <a className="text-leaf-700 underline" href={site.url}>cropplot.com</a>.
        </p>

        <h2>What {site.name} includes</h2>
        <ul>
          <li>A free garden with 2 beds and guides for 30 vegetables, herbs and fruit.</li>
          <li>Watering reminders, a harvest countdown and a companion layout for each bed.</li>
          <li>A free symptom checker, and photo diagnosis with an organic treatment plan in Pro.</li>
          <li>
            Free guides on this website:{" "}
            <Link className="text-leaf-700 underline" href="/companion-planting/">companion planting</Link>,{" "}
            <Link className="text-leaf-700 underline" href="/planting-calendar/">planting calendars</Link>,{" "}
            <Link className="text-leaf-700 underline" href="/plant-diseases/">plant diseases</Link> and{" "}
            <Link className="text-leaf-700 underline" href="/growing/">growth stages</Link>.
          </li>
        </ul>

        <h2>Contact</h2>
        <p>
          Email{" "}
          <a className="text-leaf-700 underline" href={`mailto:${site.email}`}>{site.email}</a>. The{" "}
          <Link className="text-leaf-700 underline" href="/support/">support page</Link> lists what we
          can help with.
        </p>
      </LegalPage>
    </>
  );
}
