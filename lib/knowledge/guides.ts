// Planting facts for the 30 crops. Season replaces an empty sowing-month list:
// a calendar month needs the climate API, which is not connected yet.
// germination_source growstuff uses that crop's published median. cropplot is the
// usual seed-packet or clove/crown start when Growstuff has no germination number.
// daysToHarvest stays on the crop card and is not replaced by a packet median.

export type GerminationSource = "growstuff" | "cropplot";

export type Guide = {
  slug: string;
  season: string;
  germination: string;
  germinationSource: GerminationSource;
};

export const guides: Guide[] = [
  { slug: "tomato", season: "Warm season. Sow indoors and plant out after nights stay warm.", germination: "5–10 days", germinationSource: "cropplot" },
  { slug: "bell-pepper", season: "Warm season. It needs hotter nights than tomato and stalls in the cold.", germination: "7–14 days", germinationSource: "cropplot" },
  { slug: "chili-pepper", season: "Warm season. Give it the hottest spot you have.", germination: "7–14 days", germinationSource: "cropplot" },
  { slug: "eggplant", season: "Warm season. The most cold-sensitive nightshade in this list.", germination: "7–14 days", germinationSource: "cropplot" },
  { slug: "potato", season: "Cool to mild season. Plant seed pieces after the soil can be worked.", germination: "A seed piece sprouts in 2–3 weeks. It is not grown from true seed.", germinationSource: "cropplot" },
  { slug: "zucchini", season: "Warm season. Sow once frost is past.", germination: "5–10 days", germinationSource: "cropplot" },
  { slug: "cucumber", season: "Warm season. Sow once frost is past.", germination: "3–10 days", germinationSource: "cropplot" },
  { slug: "pumpkin", season: "Warm season. It needs a long frost-free run.", germination: "5–10 days", germinationSource: "cropplot" },
  { slug: "watermelon", season: "Warm season. It needs a long hot summer.", germination: "5–10 days", germinationSource: "cropplot" },
  { slug: "lettuce", season: "Cool season. Heat and long days make it bolt.", germination: "7–12 days", germinationSource: "growstuff" },
  { slug: "spinach", season: "Cool season. Hot soil germinates poorly and the plant bolts.", germination: "11–18 days", germinationSource: "growstuff" },
  { slug: "kale", season: "Cool season. Frost sweetens the leaves.", germination: "5–10 days", germinationSource: "cropplot" },
  { slug: "swiss-chard", season: "Cool to warm. It tolerates more heat than spinach.", germination: "5–10 days", germinationSource: "cropplot" },
  { slug: "arugula", season: "Cool season. Sow little and often; heat makes it harsh.", germination: "3–7 days", germinationSource: "cropplot" },
  { slug: "bok-choy", season: "Cool season. Dry soil or a warm spell makes it bolt.", germination: "4–8 days", germinationSource: "cropplot" },
  { slug: "carrot", season: "Cool season. Sow in loose soil and keep the surface moist until it emerges.", germination: "7–21 days", germinationSource: "cropplot" },
  { slug: "radish", season: "Cool season. A cherry radish is a 25-day crop.", germination: "3–7 days", germinationSource: "cropplot" },
  { slug: "beetroot", season: "Cool season. A cold snap on young plants can make them bolt.", germination: "5–10 days", germinationSource: "cropplot" },
  { slug: "onion", season: "Cool season start. Bulbs form as the days lengthen.", germination: "10–15 days", germinationSource: "growstuff" },
  { slug: "garlic", season: "Plant cloves in autumn and harvest the next summer.", germination: "A clove sprouts in 1–2 weeks. It is not grown from seed.", germinationSource: "cropplot" },
  { slug: "spring-onion", season: "Cool to mild season. Succession sow for a steady supply.", germination: "7–14 days", germinationSource: "cropplot" },
  { slug: "bean", season: "Warm season. Sow after the soil has warmed.", germination: "7–10 days", germinationSource: "growstuff" },
  { slug: "pea", season: "Cool season. It finishes before the heat.", germination: "7–14 days", germinationSource: "cropplot" },
  { slug: "broccoli", season: "Cool season. Heat makes the heads open early.", germination: "7–14 days", germinationSource: "growstuff" },
  { slug: "cabbage", season: "Cool season. It is a long brassica, so give it room.", germination: "5–11 days", germinationSource: "growstuff" },
  { slug: "basil", season: "Warm season. Cold nights blacken it.", germination: "5–10 days", germinationSource: "cropplot" },
  { slug: "cilantro", season: "Cool season. Heat makes it bolt to seed.", germination: "18–24 days", germinationSource: "growstuff" },
  { slug: "mint", season: "Cool to mild. Grow it in its own pot; it spreads by runners.", germination: "10–15 days from seed. A cutting or division is more reliable.", germinationSource: "cropplot" },
  { slug: "rosemary", season: "Mild season. It wants sun and a pot that drains.", germination: "14–28 days from seed, often uneven. A cutting is more reliable.", germinationSource: "cropplot" },
  { slug: "strawberry", season: "Cool to mild. Plant crowns in the cool part of the year.", germination: "Plant crowns. Seed is not the usual start.", germinationSource: "cropplot" },
];
