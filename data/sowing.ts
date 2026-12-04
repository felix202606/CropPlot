// General sowing windows for the 30 CropPlot crops.
//
// Sources: Royal Horticultural Society sowing/planting guidance (rhs.org.uk vegetable
// guides and the RHS crop planner), which describes a temperate Northern Hemisphere
// climate such as the UK. The Southern Hemisphere column is the same window shifted by
// six months, the usual rule of thumb for temperate southern climates.
//
// These are general guides, not exact dates. Local frost dates, altitude and microclimate
// move the window, so check local conditions or the seed packet.

export type SowingWindow = {
  /** Temperate Northern Hemisphere, e.g. UK, northern/central US and Europe. */
  north: string;
  /** Temperate Southern Hemisphere, e.g. New Zealand, southern Australia. */
  south: string;
  /** Extra note on how or where to sow. */
  note?: string;
};

export const sowingWindows: Record<string, SowingWindow> = {
  tomato: {
    north: "Sow indoors February to April; plant out May to June, after the last frost.",
    south: "Sow indoors August to October; plant out November to December, after the last frost.",
  },
  "bell-pepper": {
    north: "Sow indoors February to April; plant out late May to June, when nights are warm.",
    south: "Sow indoors August to October; plant out late November to December, when nights are warm.",
  },
  "chili-pepper": {
    north: "Sow indoors February to April; plant out late May to June, in the warmest spot.",
    south: "Sow indoors August to October; plant out late November to December, in the warmest spot.",
  },
  eggplant: {
    north: "Sow indoors February to March; plant out late May to June, after all frost risk.",
    south: "Sow indoors August to September; plant out late November to December, after all frost risk.",
  },
  potato: {
    north: "Plant seed potatoes March to May: early varieties from March, maincrop in April.",
    south: "Plant seed potatoes September to November: early varieties from September, maincrop in October.",
  },
  zucchini: {
    north: "Sow indoors April to May; plant out late May to June, after frost.",
    south: "Sow indoors October to November; plant out late November to December, after frost.",
  },
  cucumber: {
    north: "Sow indoors April to May; plant out June, after frost.",
    south: "Sow indoors October to November; plant out December, after frost.",
  },
  pumpkin: {
    north: "Sow indoors April to May; plant out late May to June, after frost.",
    south: "Sow indoors October to November; plant out late November to December, after frost.",
  },
  watermelon: {
    north: "Sow indoors April to May; plant out June, in a warm, sheltered spot.",
    south: "Sow indoors October to November; plant out December, in a warm, sheltered spot.",
  },
  lettuce: {
    north: "Sow outdoors late March to July for summer and autumn harvests, or August for winter crops under cover.",
    south: "Sow outdoors late September to January for summer and autumn harvests, or February for winter crops under cover.",
  },
  spinach: {
    north: "Sow March to May for summer crops, or August to September for winter and spring crops.",
    south: "Sow September to November for summer crops, or February to March for winter and spring crops.",
  },
  kale: {
    north: "Sow April to June.",
    south: "Sow October to December.",
  },
  "swiss-chard": {
    north: "Sow April to July.",
    south: "Sow October to January.",
  },
  arugula: {
    north: "Sow March to September, little and often; avoid the hottest weeks.",
    south: "Sow September to March, little and often; avoid the hottest weeks.",
  },
  "bok-choy": {
    north: "Sow July to September for autumn crops; spring sowings can bolt.",
    south: "Sow January to March for autumn crops; spring sowings can bolt.",
    note: "Bok choy bolts in long spring days, so late-summer sowings are the safer choice.",
  },
  carrot: {
    north: "Sow March to July.",
    south: "Sow September to January.",
  },
  radish: {
    north: "Sow March to August.",
    south: "Sow September to February.",
  },
  beetroot: {
    north: "Sow March to July.",
    south: "Sow September to January.",
  },
  onion: {
    north: "Sow seed January to March under cover, or plant sets March to April. Autumn-sown varieties go in August to September.",
    south: "Sow seed July to September under cover, or plant sets September to October. Autumn-sown varieties go in February to March.",
  },
  garlic: {
    north: "Plant cloves October to December, or February to April in spring.",
    south: "Plant cloves April to June, or August to October in spring.",
    note: "Autumn planting is the most common choice and gives bigger bulbs in most temperate gardens.",
  },
  "spring-onion": {
    north: "Sow March to July.",
    south: "Sow September to January.",
  },
  bean: {
    north: "Sow May to July, once the soil has warmed.",
    south: "Sow November to January, once the soil has warmed.",
    note: "This is for green (French or runner) beans.",
  },
  pea: {
    north: "Sow March to June.",
    south: "Sow September to December.",
  },
  broccoli: {
    north: "Sow March to June.",
    south: "Sow September to December.",
  },
  cabbage: {
    north: "Sow March to May for summer cabbages, or May to June for winter cabbages.",
    south: "Sow September to November for summer cabbages, or November to December for winter cabbages.",
  },
  basil: {
    north: "Sow indoors or outside April to June, when nights are warm.",
    south: "Sow indoors or outside October to December, when nights are warm.",
  },
  cilantro: {
    north: "Sow April to August; sow every few weeks for a steady supply.",
    south: "Sow October to February; sow every few weeks for a steady supply.",
  },
  mint: {
    north: "Plant divisions or cuttings April to June.",
    south: "Plant divisions or cuttings October to December.",
  },
  rosemary: {
    north: "Plant in spring, April to May.",
    south: "Plant in spring, October to November.",
  },
  strawberry: {
    north: "Plant bare-root runners July to September, or pot-grown plants in spring.",
    south: "Plant bare-root runners January to March, or pot-grown plants in spring.",
  },
};

export function sowingFor(slug: string): SowingWindow | undefined {
  return sowingWindows[slug];
}

export const SOWING_DISCLAIMER =
  "General guide for temperate climates, based on Royal Horticultural Society sowing advice. Local frost dates, altitude and microclimate change the timing, so check your local conditions.";
