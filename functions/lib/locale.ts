// Stripe Customer Portal and Checkout accept this set. `auto` lets Stripe
// pick from the customer when we cannot map the browser language.
const STRIPE_LOCALES = new Set([
  "bg",
  "cs",
  "da",
  "de",
  "el",
  "en",
  "en-AU",
  "en-CA",
  "en-GB",
  "en-IE",
  "en-IN",
  "en-NZ",
  "en-SG",
  "es",
  "es-419",
  "et",
  "fi",
  "fil",
  "fr",
  "fr-CA",
  "hr",
  "hu",
  "id",
  "it",
  "ja",
  "ko",
  "lt",
  "lv",
  "ms",
  "mt",
  "nb",
  "nl",
  "pl",
  "pt",
  "pt-BR",
  "ro",
  "ru",
  "sk",
  "sl",
  "sv",
  "th",
  "tr",
  "vi",
  "zh",
  "zh-HK",
  "zh-TW",
]);

export function stripeLocale(input: string | null | undefined) {
  const first = (input ?? "").split(",")[0]?.split(";")[0]?.trim().replaceAll("_", "-") ?? "";
  if (!first) return "auto";
  const match = [...STRIPE_LOCALES].find((locale) => locale.toLowerCase() === first.toLowerCase());
  if (match) return match;

  const lower = first.toLowerCase();
  if (lower.startsWith("zh")) {
    if (lower.includes("hant") || lower.startsWith("zh-tw")) return "zh-TW";
    if (lower.startsWith("zh-hk")) return "zh-HK";
    return "zh";
  }
  if (lower.startsWith("pt-br")) return "pt-BR";
  if (lower.startsWith("fr-ca")) return "fr-CA";
  if (lower.startsWith("es-")) return "es-419";
  if (lower === "no" || lower === "nn" || lower.startsWith("nb")) return "nb";
  if (lower === "tl" || lower.startsWith("fil")) return "fil";

  const primary = lower.split("-")[0] ?? "";
  if (primary === "en") return "en";
  return STRIPE_LOCALES.has(primary) ? primary : "auto";
}
