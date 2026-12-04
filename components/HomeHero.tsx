import { defaultHomeCopy } from "@/lib/home-copy";
import Link from "next/link";

function lines(value: string) {
  return value.split("\n");
}

export function HomeHero() {
  const copy = defaultHomeCopy;
  const headline = lines(copy.headline);

  return (
    <div>
      <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold text-leaf-700 ring-1 ring-leaf-200">
        {copy.eyebrow}
      </span>
      <h1 className="mt-5 font-display text-5xl font-semibold leading-[1.05] tracking-tight text-leaf-900 md:text-6xl">
        {headline.map((line, index) => (
          <span key={index}>
            {index > 0 ? <br /> : null}
            {line}
          </span>
        ))}
      </h1>
      <p className="mt-6 max-w-lg text-lg text-soil-900/75">{copy.subhead}</p>
      <form action="/quiz/" method="get" className="mt-8 max-w-lg rounded-3xl bg-white p-3 shadow-lg shadow-leaf-900/10 ring-1 ring-soil-100">
        <label htmlFor="location" className="px-2 text-xs font-semibold uppercase tracking-wider text-leaf-700">
          City or USDA zone
        </label>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <input
            id="location"
            name="location"
            required
            placeholder="Austin, Seattle, or zone 9b"
            className="min-w-0 flex-1 rounded-full bg-soil-50 px-4 py-3 text-sm outline-none ring-1 ring-soil-100 focus:ring-leaf-500"
          />
          <button type="submit" className="rounded-full bg-leaf-600 px-5 py-3 text-sm font-semibold text-white hover:bg-leaf-700">
            See the season
          </button>
        </div>
        <p className="px-2 pt-2 text-xs text-soil-900/55">Season guide: see which crops suit the season in your zone.</p>
      </form>
      <div className="mt-5 flex flex-wrap gap-3">
        <Link
          href={copy.primaryHref || "#download"}
          className="rounded-full bg-leaf-600 px-6 py-3 font-semibold text-white hover:bg-leaf-700"
        >
          {copy.primaryLabel}
        </Link>
        <Link
          href={copy.secondaryHref || "#features"}
          className="rounded-full bg-white px-6 py-3 font-semibold text-leaf-900 ring-1 ring-soil-100 hover:ring-leaf-200"
        >
          {copy.secondaryLabel}
        </Link>
      </div>
      <p className="mt-4 text-sm text-soil-900/60">{copy.footnote}</p>
    </div>
  );
}
