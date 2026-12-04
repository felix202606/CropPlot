export type CalendarPlace = {
  slug: string;
  name: string;
  kind: "zone" | "city";
  aliases: string[];
  /** USDA average annual extreme minimum. Not a last-frost date. */
  winterLow: string | null;
  weather: "nws" | "none";
  summary: string;
};

export const calendars: CalendarPlace[] = [
  {
    slug: "zone-5b",
    name: "USDA Zone 5b",
    kind: "zone",
    aliases: ["5b", "zone 5b", "usda zone 5b"],
    winterLow: "-15 to -10°F (-26.1 to -23.3°C)",
    weather: "nws",
    summary:
      "A cold-winter band in the United States. Cool-season crops fit the short mild stretch. Warm-season crops need a long indoor start. Each crop below is grouped by its growing season.",
  },
  {
    slug: "zone-6a",
    name: "USDA Zone 6a",
    kind: "zone",
    aliases: ["6a", "zone 6a", "usda zone 6a"],
    winterLow: "-10 to -5°F (-23.3 to -20.6°C)",
    weather: "nws",
    summary:
      "Cold winters and a moderate frost-free stretch. Use each crop's season line below. Each crop below is grouped by its growing season.",
  },
  {
    slug: "zone-6b",
    name: "USDA Zone 6b",
    kind: "zone",
    aliases: ["6b", "zone 6b", "usda zone 6b"],
    winterLow: "-5 to 0°F (-20.6 to -17.8°C)",
    weather: "nws",
    summary:
      "Still a cold-winter zone. Cool crops lead the schedule. Warm crops wait until nights stay warm. Each crop below is grouped by its growing season.",
  },
  {
    slug: "zone-7a",
    name: "USDA Zone 7a",
    kind: "zone",
    aliases: ["7a", "zone 7a", "usda zone 7a"],
    winterLow: "0 to 5°F (-17.8 to -15°C)",
    weather: "nws",
    summary:
      "Winters are milder than zone 6, and the last frost still varies by city. The crops below are grouped by growing season.",
  },
  {
    slug: "zone-7b",
    name: "USDA Zone 7b",
    kind: "zone",
    aliases: ["7b", "zone 7b", "usda zone 7b"],
    winterLow: "5 to 10°F (-15 to -12.2°C)",
    weather: "nws",
    summary:
      "A mild-winter US band. Cool crops still bolt in heat, and warm crops still wait for warm nights. Each crop below is grouped by its growing season.",
  },
  {
    slug: "zone-8a",
    name: "USDA Zone 8a",
    kind: "zone",
    aliases: ["8a", "zone 8a", "usda zone 8a"],
    winterLow: "10 to 15°F (-12.2 to -9.4°C)",
    weather: "nws",
    summary:
      "Winter lows are moderate. Many cool crops can take an early or late sowing, but the month depends on the garden, not the zone number alone.",
  },
  {
    slug: "zone-8b",
    name: "USDA Zone 8b",
    kind: "zone",
    aliases: ["8b", "zone 8b", "usda zone 8b"],
    winterLow: "15 to 20°F (-9.4 to -6.7°C)",
    weather: "nws",
    summary:
      "A mild US winter band. Warm-season crops get a longer run. Each crop below is grouped by its growing season.",
  },
  {
    slug: "zone-9a",
    name: "USDA Zone 9a",
    kind: "zone",
    aliases: ["9a", "zone 9a", "usda zone 9a"],
    winterLow: "20 to 25°F (-6.7 to -3.9°C)",
    weather: "nws",
    summary:
      "Winters rarely stay hard. Cool crops are the ones that struggle in summer heat. Each crop below is grouped by its growing season.",
  },
  {
    slug: "zone-9b",
    name: "USDA Zone 9b",
    kind: "zone",
    aliases: ["9b", "zone 9b", "usda zone 9b"],
    winterLow: "25 to 30°F (-3.9 to -1.1°C)",
    weather: "nws",
    summary:
      "A warm-winter US band. Heat, not frost, is the usual limit for lettuce and spinach. Each crop below is grouped by its growing season.",
  },
  {
    slug: "zone-10a",
    name: "USDA Zone 10a",
    kind: "zone",
    aliases: ["10a", "zone 10a", "usda zone 10a"],
    winterLow: "30 to 35°F (-1.1 to 1.7°C)",
    weather: "nws",
    summary:
      "Frost is uncommon. Cool crops need the cooler part of the year. Warm crops can run a long season. Each crop below is grouped by its growing season.",
  },
  {
    slug: "zone-10b",
    name: "USDA Zone 10b",
    kind: "zone",
    aliases: ["10b", "zone 10b", "usda zone 10b"],
    winterLow: "35 to 40°F (1.7 to 4.4°C)",
    weather: "nws",
    summary:
      "One of the warmest USDA bands. Plan around heat and rain. Each crop below is grouped by its growing season.",
  },
  {
    slug: "austin-tx",
    name: "Austin, Texas",
    kind: "city",
    aliases: ["austin", "austin tx", "austin, texas", "austin texas"],
    winterLow: null,
    weather: "nws",
    summary:
      "Austin is in the United States, so the CropPlot app can show current National Weather Service conditions. The crops below are grouped by growing season.",
  },
  {
    slug: "seattle-wa",
    name: "Seattle, Washington",
    kind: "city",
    aliases: ["seattle", "seattle wa", "seattle, washington", "seattle washington"],
    winterLow: null,
    weather: "nws",
    summary:
      "Seattle is in the United States, so the app can show current National Weather Service conditions. Cool, wet springs are common. The crops below are grouped by growing season.",
  },
  {
    slug: "london",
    name: "London",
    kind: "city",
    aliases: ["london", "london uk", "london, uk"],
    winterLow: null,
    weather: "none",
    summary:
      "London is outside the United States. The crops below are grouped by growing season.",
  },
  {
    slug: "sydney",
    name: "Sydney",
    kind: "city",
    aliases: ["sydney", "sydney australia"],
    winterLow: null,
    weather: "none",
    summary:
      "Sydney is outside the United States, and its seasons run opposite a northern USDA zone. The crops below are grouped by growing season.",
  },
];

export function getCalendar(slug: string) {
  return calendars.find((place) => place.slug === slug);
}

export function matchPlace(raw: string) {
  const query = raw.trim().toLowerCase().replace(/\s+/g, " ");
  if (!query) return undefined;
  const zone = query.match(/^(?:usda\s+)?(?:zone\s+)?(\d{1,2}[ab])$/);
  if (zone) return calendars.find((place) => place.slug === `zone-${zone[1]}`);
  return calendars.find(
    (place) => place.aliases.includes(query) || place.name.toLowerCase() === query || place.slug === query,
  );
}
