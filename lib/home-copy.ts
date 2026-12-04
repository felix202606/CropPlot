export type HomeCopy = {
  eyebrow: string;
  headline: string;
  subhead: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  footnote: string;
};

export type DownloadCopy = {
  title: string;
  body: string;
  cta: string;
};

export const defaultHomeCopy: HomeCopy = {
  eyebrow: "CropPlot · Vegetable garden planner for iPhone and Android",
  headline: "Grow more food.\nLose fewer plants.",
  subhead:
    "CropPlot is a vegetable garden planner for iPhone and Android. Plan two beds, follow 30 crops, and see which neighbours help. Pro adds more beds and a photo diagnosis.",
  primaryLabel: "See the crops",
  primaryHref: "/companion-planting/",
  secondaryLabel: "See features",
  secondaryHref: "#features",
  footnote: "Free for 2 beds and 30 crops. Pro is $9.99/month or $49.99/year.",
};

export const defaultDownloadCopy: DownloadCopy = {
  title: "CropPlot for iPhone and Android",
  body: "The garden stays on your phone. Sign in with the same email you use on this site when you turn Pro on.",
  cta: "Email us",
};

export function asHomeCopy(value: unknown): HomeCopy {
  const data = (value ?? {}) as Partial<HomeCopy>;
  return { ...defaultHomeCopy, ...data };
}

export function asDownloadCopy(value: unknown): DownloadCopy {
  const data = (value ?? {}) as Partial<DownloadCopy>;
  return { ...defaultDownloadCopy, ...data };
}
