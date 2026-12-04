"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { guideFor, seasonBand } from "@/data/crops";
import { matchPlace } from "@/data/zones";
import { crops } from "@/lib/knowledge/crops";

export function SeasonQuiz() {
  const params = useSearchParams();
  const location = params.get("location")?.trim() ?? "";
  const place = location ? matchPlace(location) : undefined;
  const rows = crops.map((crop) => ({
    crop,
    season: guideFor(crop.slug)?.season ?? "",
    band: seasonBand(guideFor(crop.slug)?.season ?? ""),
  }));

  return (
    <section className="mx-auto max-w-3xl px-5 py-16">
      <h1 className="font-display text-5xl font-semibold text-leaf-900">Season check</h1>
      <p className="mt-4 text-lg text-soil-900/75">
        Enter a city we list, or a USDA zone from 5b to 10b. See which of the 30 crops are warm-season or cool-season there.
      </p>
      <form action="/quiz/" method="get" className="mt-8 flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor="quiz-location">
          City or USDA zone
        </label>
        <input
          id="quiz-location"
          name="location"
          defaultValue={location}
          placeholder="Austin, Seattle, or zone 9b"
          className="min-w-0 flex-1 rounded-full bg-white px-4 py-3 text-sm ring-1 ring-soil-100 outline-none focus:ring-leaf-500"
        />
        <button type="submit" className="rounded-full bg-leaf-600 px-5 py-3 text-sm font-semibold text-white">
          See the season
        </button>
      </form>

      {location ? (
        <div className="mt-8 rounded-3xl border border-leaf-200 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-leaf-700">Quick answer</p>
          {place ? (
            <>
              <p className="mt-2 text-lg">{place.summary}</p>
              <Link href={`/planting-calendar/${place.slug}/`} className="mt-4 inline-block font-semibold text-leaf-700 hover:underline">
                Open the {place.name} page
              </Link>
            </>
          ) : (
            <p className="mt-2 text-lg">
              CropPlot has no frost lookup for “{location}”. Use the season on each crop, or pick a zone from 5b to 10b.
            </p>
          )}
        </div>
      ) : null}

      <div className="mt-10 grid gap-8">
        {(
          [
            ["warm", "Warm season"],
            ["cool", "Cool season"],
            ["other", "Mild or other"],
          ] as const
        ).map(([band, title]) => (
          <section key={band}>
            <h2 className="text-2xl font-semibold">{title}</h2>
            <ul className="mt-3 space-y-2">
              {rows
                .filter((row) => row.band === band)
                .map((row) => (
                  <li key={row.crop.slug} className="rounded-2xl bg-white px-4 py-3 ring-1 ring-soil-100">
                    <Link href={`/companion-planting/${row.crop.slug}/`} className="font-semibold hover:underline">
                      {row.crop.name}
                    </Link>
                    <p className="text-sm text-soil-900/70">{row.season}</p>
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
}
