import { PageJsonLd } from "@/components/PageJsonLd";
import type { Metadata } from "next";
import Link from "next/link";
import { calendars } from "@/data/zones";

export const metadata: Metadata = {
  title: "Planting Calendars by USDA Zone and City",
  description:
    "Season guides for USDA zones 5b to 10b and popular cities. Each calendar groups the 30 CropPlot crops into warm-season, cool-season and mild-season crops.",
  alternates: { canonical: "/planting-calendar/" },
};

export default function CalendarIndex() {
  const zones = calendars.filter((place) => place.kind === "zone");
  const cities = calendars.filter((place) => place.kind === "city");
  return (
    <section className="mx-auto max-w-6xl px-5 py-16">
      <PageJsonLd
        path="/planting-calendar/"
        name="Planting Calendars by USDA Zone and City"
        description="Season guides for USDA zones 5b to 10b and popular cities. Each calendar groups the 30 CropPlot crops into warm-season, cool-season and mild-season crops."
        type="CollectionPage"
        breadcrumbs={[{ name: "Home", path: "/" }, { name: "Planting calendars", path: "/planting-calendar/" }]}
      />
      <h1 className="font-display text-5xl font-semibold text-leaf-900">Planting calendars</h1>
      <p className="mt-4 max-w-2xl text-lg text-soil-900/75">
        A USDA zone describes the average winter low for an area. These pages group the same 30 crops by the season on
        each crop card: warm-season, cool-season, or mild-season.
      </p>
      <h2 className="mt-12 text-2xl font-semibold">USDA zones</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {zones.map((place) => (
          <li key={place.slug}>
            <Link href={`/planting-calendar/${place.slug}/`} className="block rounded-2xl bg-white p-4 ring-1 ring-soil-100 hover:ring-leaf-500">
              <span className="font-semibold">{place.name}</span>
              <span className="mt-1 block text-sm text-soil-900/60">{place.winterLow}</span>
            </Link>
          </li>
        ))}
      </ul>
      <h2 className="mt-12 text-2xl font-semibold">Cities</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {cities.map((place) => (
          <li key={place.slug}>
            <Link href={`/planting-calendar/${place.slug}/`} className="block rounded-2xl bg-white p-4 ring-1 ring-soil-100 hover:ring-leaf-500">
              <span className="font-semibold">{place.name}</span>
              <span className="mt-1 block text-sm text-soil-900/60">
                {place.weather === "nws" ? "Current US weather in the app" : "Outside US weather coverage"}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
