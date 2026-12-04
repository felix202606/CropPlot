import { crops, getCrop } from "@/lib/knowledge/crops";
import { cropDiseases, diseases, type Disease } from "@/lib/knowledge/diseases";
import remediesFile from "@/lib/knowledge/omri_remedies.json";

type Remedy = { id: string; name: string; use: string; doNot: string };

const remedies = remediesFile.remedies as Remedy[];

export type CareStep = { name: string; text: string };

export type ProblemPage = {
  slug: string;
  name: string;
  kind: "disease" | "pest" | "cultural";
  pathogen: string | null;
  crops: { slug: string; name: string }[];
  signs: string | null;
  steps: CareStep[];
  products: Remedy[];
};

function sentences(text: string) {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function productById(id: string) {
  return remedies.find((item) => item.id === id);
}

function stepsFrom(action: string | undefined, products: Remedy[]): CareStep[] {
  const steps: CareStep[] = sentences(action ?? "")
    .slice(0, 3)
    .map((text, index) => ({ name: index === 0 ? "Do this first" : "Then", text }));
  for (const product of products ?? []) {
    if (steps.length >= 3) break;
    steps.push({ name: product.name, text: `${product.use} ${product.doNot}` });
  }
  if (steps.length === 0) {
    steps.push({
      name: "Do not invent a spray",
      text: "No treatment line is on the crop card. Remove the worst growth and ask a local extension service before you spray.",
    });
  }
  return steps.slice(0, 3);
}

function catalogPage(disease: Disease): ProblemPage {
  const links = cropDiseases.filter((link) => link.diseaseId === disease.id);
  const cropCards = links
    .map((link) => getCrop(link.cropSlug))
    .filter((crop) => crop !== undefined);
  const issue = cropCards
    .flatMap((crop) => crop.issues)
    .find((item) => item.name.toLowerCase() === disease.standardName.toLowerCase());
  const products = [...new Set(links.flatMap((link) => link.remedies))]
    .map((id) => productById(id))
    .filter((item) => item !== undefined);
  return {
    slug: disease.id,
    name: disease.standardName,
    kind: disease.kind,
    pathogen: disease.pathogen,
    crops: cropCards.map((crop) => ({ slug: crop.slug, name: crop.name })),
    signs: issue?.look ?? null,
    steps: stepsFrom(issue?.omri, products),
    products,
  };
}

function culturalPages(): ProblemPage[] {
  const pages: ProblemPage[] = [];
  for (const crop of crops) {
    for (const issue of crop.issues) {
      if (issue.kind !== "cultural") continue;
      const issueSlug = issue.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      pages.push({
        slug: `${crop.slug}-${issueSlug}`,
        name: `${crop.name} ${issue.name}`,
        kind: "cultural",
        pathogen: null,
        crops: [{ slug: crop.slug, name: crop.name }],
        signs: issue.look,
        steps: stepsFrom(issue.omri, []),
        products: [],
      });
    }
  }
  return pages;
}

export const problemPages: ProblemPage[] = [...diseases.map(catalogPage), ...culturalPages()];

export type CropProblemPage = {
  diseaseSlug: string;
  cropSlug: string;
  title: string;
  problemName: string;
  cropName: string;
  signs: string;
  steps: CareStep[];
  products: Remedy[];
};

export const cropProblemPages: CropProblemPage[] = problemPages.flatMap((page) => {
  if (page.kind === "cultural" || page.crops.length < 2) return [];
  return page.crops.flatMap((crop) => {
    const card = getCrop(crop.slug);
    const issue = card?.issues.find((item) => item.name.toLowerCase() === page.name.toLowerCase());
    if (!issue) return [];
    return [
      {
        diseaseSlug: page.slug,
        cropSlug: crop.slug,
        title: `${issue.name} on ${crop.name}`,
        problemName: page.name,
        cropName: crop.name,
        signs: issue.look,
        steps: stepsFrom(issue.omri, page.products),
        products: page.products,
      },
    ];
  });
});

export function getCropProblem(diseaseSlug: string, cropSlug: string) {
  return cropProblemPages.find((page) => page.diseaseSlug === diseaseSlug && page.cropSlug === cropSlug);
}

export function getProblem(slug: string) {
  return problemPages.find((page) => page.slug === slug);
}

export function problemHref(cropSlug: string, issueName: string) {
  const specific = cropProblemPages.find(
    (page) => page.cropSlug === cropSlug && page.problemName.toLowerCase() === issueName.toLowerCase(),
  );
  if (specific) return `/plant-diseases/${specific.diseaseSlug}/${specific.cropSlug}/`;
  const disease = diseases.find((item) => item.standardName.toLowerCase() === issueName.toLowerCase());
  if (disease && cropDiseases.some((link) => link.cropSlug === cropSlug && link.diseaseId === disease.id)) {
    return `/plant-diseases/${disease.id}/`;
  }
  const issueSlug = issueName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const cultural = problemPages.find((page) => page.slug === `${cropSlug}-${issueSlug}`);
  return cultural ? `/plant-diseases/${cultural.slug}/` : null;
}

export const featuredProblems = [
  "tomato-early-blight",
  "cucurbit-powdery-mildew",
  "tomato-blossom-end-rot",
  "late-blight",
  "aphids",
  "lettuce-downy-mildew",
]
  .map((slug) => getProblem(slug))
  .filter((page) => page !== undefined);
