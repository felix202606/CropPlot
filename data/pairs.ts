import { crops, getCrop } from "@/lib/knowledge/crops";

export type PairNote = {
  tone: "good" | "avoid";
  reason: string;
  source: string;
};

export type Pairing = {
  a: string;
  b: string;
  notes: PairNote[];
};

function buildPairings() {
  const map = new Map<string, Pairing>();
  for (const crop of crops) {
    for (const tone of ["good", "avoid"] as const) {
      for (const relation of crop[tone]) {
        if (!getCrop(relation.slug) || relation.slug === crop.slug) continue;
        const [a, b] = [crop.slug, relation.slug].sort();
        const key = `${a}|${b}`;
        const row = map.get(key) ?? { a, b, notes: [] };
        if (!row.notes.some((note) => note.source === crop.slug && note.tone === tone)) {
          row.notes.push({ tone, reason: relation.reason, source: crop.slug });
        }
        map.set(key, row);
      }
    }
  }
  return [...map.values()];
}

export const pairings = buildPairings();

export function pairPath(left: string, right: string) {
  const [a, b] = [left, right].sort();
  return `/companion-planting/${a}/${b}/`;
}

export function getPairing(left: string, right: string) {
  const [a, b] = [left, right].sort();
  return pairings.find((pair) => pair.a === a && pair.b === b);
}

export function pairVerdict(pair: Pairing) {
  const names = (slug: string) => getCrop(slug)?.name ?? slug;
  const avoids = pair.notes.filter((note) => note.tone === "avoid");
  const goods = pair.notes.filter((note) => note.tone === "good");
  const left = names(pair.a);
  const right = names(pair.b);
  if (avoids.length > 0 && goods.length > 0) {
    return `${left} and ${right} are a mixed pair. One crop card lists a benefit and the other says to keep them apart.`;
  }
  if (avoids.length > 0) {
    return `Keep ${left.toLowerCase()} and ${right.toLowerCase()} apart.`;
  }
  return `${left} and ${right} can share a bed.`;
}
