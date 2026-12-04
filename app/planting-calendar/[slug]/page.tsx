import type { Metadata } from "next";
import Link from "next/link";
import { PageJsonLd } from "@/components/PageJsonLd";
import { notFound } from "next/navigation";
import { guideFor, seasonBand } from "@/data/crops";
import { calendars, getCalendar } from "@/data/zones";
import { crops } from "@/lib/knowledge/crops";
import { fitDescription } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return calendars.map((place) => ({ slug: place.slug }));
}

type SlugPage = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: SlugPage): Promise<Metadata> {
  const { slug } = await params;
  const place = getCalendar(slug);
  if (!place) return {};
  return {
    title: `${place.name} Planting Calendar`,
    description: fitDescription([place.summary, `Warm-season, cool-season and mild-season crops for ${place.name}.`]),
    alternates: { canonical: `/planting-calendar/${place.slug}/` },
  };
}

export default async function CalendarPage({ params }: SlugPage) {
  const { slug } = await params;
  const place = getCalendar(slug);
  if (!place) notFound();

  const rows = crops.map((crop) => {
    const guide = guideFor(crop.slug);
    return {
      crop,
      season: guide?.season ?? "",
      band: seasonBand(guide?.season ?? ""),
    };
  });
  const groups = [
    ["warm", "Warm-season crops"],
    ["cool", "Cool-season crops"],
    ["other", "Mild or other seasons"],
  ] as const;

  return (
    <article className="mx-auto max-w-4xl px-5 py-14">
      <PageJsonLd
        path={`/planting-calendar/${place.slug}/`}
        name={`${place.name} Planting Calendar`}
        description={place.summary}
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Planting calendars", path: "/planting-calendar/" },
          { name: place.name, path: `/planting-calendar/${place.slug}/` },
        ]}
      />
      <nav className="text-sm text-soil-900/60">
        <Link href="/planting-calendar/" className="hover:text-leaf-700">
          Planting calendars
        </Link>{" "}
        / {place.name}
      </nav>
      <h1 className="mt-4 font-display text-4xl font-semibold text-leaf-900 md:text-5xl">
        {place.name} planting calendar
      </h1>
      <div className="mt-6 rounded-3xl border border-leaf-200 bg-white p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-leaf-700">Quick answer</p>
        <p className="mt-2 text-lg">{place.summary}</p>
        {place.winterLow ? (
          <p className="mt-3 text-sm text-soil-900/70">Average annual extreme minimum: {place.winterLow}. This is the temperature range that defines the USDA zone.</p>
        ) : null}
      </div>

      {groups.map(([band, title]) => {
        const items = rows.filter((row) => row.band === band);
        if (items.length === 0) return null;
        return (
          <section key={band} className="mt-10">
            <h2 className="text-2xl font-semibold text-leaf-900">{title}</h2>
            <div className="mt-4 overflow-x-auto rounded-2xl bg-white ring-1 ring-soil-100">
              <table className="w-full text-left text-sm">
                <thead className="bg-soil-50 text-xs uppercase tracking-wider text-soil-900/50">
                  <tr>
                    <th className="px-4 py-3">Crop</th>
                    <th className="px-4 py-3">Season</th>
                    <th className="px-4 py-3">Harvest</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((row) => (
                    <tr key={row.crop.slug} className="border-t border-soil-100">
                      <td className="px-4 py-3 font-semibold">
                        <Link href={`/companion-planting/${row.crop.slug}/`} className="hover:underline">
                          {row.crop.name}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-soil-900/80">{row.season}</td>
                      <td className="px-4 py-3 text-soil-900/80">{row.crop.daysToHarvest}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}

      <aside className="mt-14 rounded-3xl bg-leaf-900 p-8 text-white">
        <h2 className="font-display text-2xl font-semibold">Plan the bed in the app</h2>
        <p className="mt-2 text-leaf-100">
          {place.weather === "nws"
            ? "In the United States the home screen shows current National Weather Service conditions for your garden."
            : "Your garden plan stays on your phone, wherever you garden."}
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
