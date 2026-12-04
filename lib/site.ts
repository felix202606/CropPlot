export const site = {
  name: "CropPlot",
  // Registered legal entity that operates CropPlot (used in the footer, About,
  // Privacy, Terms, Support and Organization structured data).
  legalName: "SPARK X TECHNOLOGY SDN. BHD.",
  url: "https://cropplot.com",
  email: "support@cropplot.com",
  tagline: "Plan, grow and protect your vegetable garden.",
  description:
    "CropPlot is a vegetable garden planner for iPhone and Android. Plan your beds, follow 30 crop guides and see which plants grow well together.",
};

export type Plan = {
  id: "free" | "monthly" | "annual";
  name: string;
  price: string;
  period: string;
  blurb: string;
  features: string[];
  cta: string;
  href: string;
  highlighted?: boolean;
  badge?: string;
};

export const plans: Plan[] = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    period: "forever",
    blurb: "Plan a home garden on your phone.",
    features: [
      "2 garden beds",
      "Guides for 30 vegetables, herbs and fruit",
      "Watering reminders and a harvest countdown",
      "Companion layout for each bed",
      "A symptom checker with home recipes",
    ],
    cta: "Get the app",
    href: "/#download",
  },
  {
    id: "monthly",
    name: "Monthly",
    price: "$9.99",
    period: "per month",
    blurb: "More beds, and a photo diagnosis when a plant looks sick.",
    features: [
      "Everything in Free",
      "More than 2 garden beds",
      "Photo diagnosis with an organic treatment plan",
    ],
    cta: "Get Pro in the app",
    href: "/#download",
  },
  {
    id: "annual",
    name: "Annual",
    price: "$49.99",
    period: "per year",
    blurb: "The same Pro garden, billed once a year.",
    features: [
      "Everything in Free",
      "More than 2 garden beds",
      "Photo diagnosis with an organic treatment plan",
    ],
    cta: "Get Pro in the app",
    href: "/#download",
    highlighted: true,
    badge: "Save 58%",
  },
];

export type Feature = {
  icon: string;
  title: string;
  body: string;
  pro?: boolean;
};

export const features: Feature[] = [
  {
    icon: "🪴",
    title: "Two beds to start",
    body: "Lay out two garden beds and fill the squares. Pro unlocks more beds.",
  },
  {
    icon: "📚",
    title: "30 crop guides",
    body: "Cherry tomato through strawberry, with sun, water, spacing and days to harvest for each one.",
  },
  {
    icon: "💧",
    title: "Watering and harvest",
    body: "A reminder when a crop is due for water, and a countdown to the next harvest.",
  },
  {
    icon: "📸",
    title: "Photo diagnosis",
    body: "Photograph a sick leaf and get a likely problem plus an organic treatment plan.",
    pro: true,
  },
  {
    icon: "🌤️",
    title: "Local weather",
    body: "In the United States, the home screen shows the current National Weather Service conditions for your garden.",
  },
  {
    icon: "🧩",
    title: "Companion layout",
    body: "The bed grid marks neighbours that help each other and neighbours that should stay apart.",
  },
];

export const faqs = [
  {
    q: "Is CropPlot really free?",
    a: "The free garden includes 2 beds, guides for 30 crops, watering reminders, a harvest countdown and the companion layout. Pro adds more beds and photo diagnosis.",
  },
  {
    q: "Which devices are supported?",
    a: "CropPlot is for iPhone and Android. Beds and plants stay on the phone. An account is used to sign in and to turn Pro on.",
  },
  {
    q: "How accurate is the AI pest diagnosis?",
    a: "Diagnosis works best with a clear, close-up photo in daylight. Every result includes a confidence level and organic-first treatment options, and we recommend confirming serious problems with a local extension service.",
  },
  {
    q: "Can I cancel Pro anytime?",
    a: "Yes. Monthly Pro is $9.99 and renews each month. Annual Pro is $49.99 and renews each year. Cancel in the App Store or Google Play and keep Pro until the period you already paid for ends. Pro subscriptions are bought in the App Store or Google Play; website checkout is not open yet.",
  },
];
