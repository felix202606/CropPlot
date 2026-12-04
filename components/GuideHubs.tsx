import Link from "next/link";
import { featuredProblems } from "@/data/diseases";
import { calendars } from "@/data/zones";

const featuredPlaces = ["zone-5b", "zone-6b", "zone-7b", "zone-8b", "zone-9b", "zone-10b", "austin-tx", "seattle-wa", "london", "sydney"]
  .map((slug) => calendars.find((place) => place.slug === slug))
  .filter((place) => place !== undefined);

export function GuideHubs() {
  return (
    <div className="mt-16 grid gap-10 lg:grid-cols-2">
      <section>
        <h3 className="font-display text-2xl font-semibold text-leaf-900">Popular planting calendars by climate zone</h3>
        <p className="mt-2 text-sm text-soil-900/70">
          Each page lists the 30 crops by season (warm, cool or mild) for USDA zones 5b to 10b and popular cities.
        </p>
        <ul className="mt-5 grid gap-2 sm:grid-cols-2">
          {featuredPlaces.map((place) => (
            <li key={place.slug}>
              <Link
                href={`/planting-calendar/${place.slug}/`}
                className="block rounded-2xl bg-white px-4 py-3 text-sm font-semibold ring-1 ring-soil-100 hover:ring-leaf-500"
              >
                {place.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h3 className="font-display text-2xl font-semibold text-leaf-900">Common vegetable diseases and organic fixes</h3>
        <p className="mt-2 text-sm text-soil-900/70">
          Steps come from the crop cards and the named organic products. No extra spray is added.
        </p>
        <ul className="mt-5 grid gap-2">
          {featuredProblems.map((problem) => (
            <li key={problem.slug}>
              <Link
                href={`/plant-diseases/${problem.slug}/`}
                className="block rounded-2xl bg-white px-4 py-3 text-sm font-semibold ring-1 ring-soil-100 hover:ring-leaf-500"
              >
                {problem.name}
                {problem.crops[0] && !problem.name.includes(problem.crops[0].name) ? (
                  <span className="ml-2 font-medium text-soil-900/50">{problem.crops[0].name}</span>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
