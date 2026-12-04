import { crops, getCrop, type Crop } from "@/lib/knowledge/crops";
import { guides } from "@/lib/knowledge/guides";

export { crops, getCrop };
export type { Crop };

export function guideFor(slug: string) {
  return guides.find((guide) => guide.slug === slug);
}

function cropName(slug: string) {
  return getCrop(slug)?.name ?? slug;
}

export function quickAnswer(crop: Crop) {
  const best = crop.good.slice(0, 2).map((item) => cropName(item.slug));
  const worst = crop.avoid.slice(0, 2).map((item) => cropName(item.slug));
  const bestLine = best.length
    ? `${best.join(" and ")} ${best.length > 1 ? "are strong neighbours" : "is a strong neighbour"}.`
    : "No shared-bed companion is listed.";
  const worstLine = worst.length
    ? `Keep it apart from ${worst.join(" and ")}.`
    : "No common antagonist is listed.";
  return `${bestLine} ${worstLine}`;
}

export function companionFaqs(crop: Crop) {
  const lower = crop.name.toLowerCase();
  const faqs: { q: string; a: string }[] = [];

  faqs.push({
    q: `What are the best companion plants for ${lower}?`,
    a: crop.good.length
      ? crop.good
          .slice(0, 3)
          .map((item) => `${cropName(item.slug)}: ${item.reason}`)
          .join(" ")
      : `No shared-bed companion is listed for ${lower}.`,
  });

  faqs.push({
    q: `What should you avoid planting near ${lower}?`,
    a: crop.avoid.length
      ? crop.avoid
          .slice(0, 3)
          .map((item) => `${cropName(item.slug)}: ${item.reason}`)
          .join(" ")
      : `No common bad neighbour is listed for ${lower}.`,
  });

  const friend = crop.good[0];
  if (friend) {
    faqs.push({
      q: `Can you plant ${lower} next to ${cropName(friend.slug).toLowerCase()}?`,
      a: `Yes. ${friend.reason}`,
    });
  }

  const enemy = crop.avoid[0];
  if (enemy) {
    faqs.push({
      q: `Can you plant ${lower} next to ${cropName(enemy.slug).toLowerCase()}?`,
      a: `No. ${enemy.reason}`,
    });
  } else {
    faqs.push({
      q: `How much sun does ${lower} need?`,
      a: crop.sun,
    });
  }

  return faqs.slice(0, 4);
}

export function seasonBand(season: string): "warm" | "cool" | "other" {
  const text = season.toLowerCase();
  if (text.startsWith("warm")) return "warm";
  if (text.startsWith("cool")) return "cool";
  return "other";
}
