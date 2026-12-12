// GA4 (Google Analytics 4) helpers for the CropPlot website.
//
// The measurement ID comes from the GA4 web data stream "CropPlot Web"
// (property 565681919). NEXT_PUBLIC_GA_MEASUREMENT_ID can override it.

export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "G-VJK9PV23GN";

// ---------------------------------------------------------------------------
// Event list (keep in sync with components/AnalyticsEvents.tsx, DownloadBand and AccountForm)
//
//  app_store_click     Click on the App Store badge ("Coming soon" span, via data-store) or an apps.apple.com link
//  google_play_click   Click on the Google Play badge ("Coming soon" span, via data-store) or a play.google.com link
//  download_click      Click on a link to the download section (/#download, #download)
//  pricing_view        The pricing section (#pricing) or /pricing/ page came into view (once per page view)
//  pricing_plan_click  Click on a pricing plan button; param plan = free | monthly | annual
//  sign_up             Email code created a new account; param method = email
//  login               Email code signed in an existing account; param method = email
//  oauth_login_start   Google/Apple sign-in started; param method = google | apple (the result
//                      happens after the redirect back, so only the start is tracked here)
//  support_email_click Click on a mailto: link to support
//  outbound_click      Click on a link to another website; params link_url, link_domain
//  season_search       Hero "City or USDA zone" form submitted
//
//  Scroll depth (90%) and outbound clicks are also collected automatically by
//  GA4 Enhanced measurement if it is switched on in the GA4 web stream settings.
//  First-touch attribution (utm_source/medium/campaign/content, ref code, referrer,
//  landing page) from AttributionCapture is sent as user properties, see
//  attributionUserProperties() below.
// ---------------------------------------------------------------------------

export type GaParams = Record<string, string | number | boolean | undefined>;

type Gtag = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

export function trackEvent(name: string, params: GaParams = {}) {
  if (typeof window === "undefined") return;
  if (window.location.pathname.startsWith("/admin")) return;
  const clean: GaParams = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") clean[key] = value;
  }
  if (typeof window.gtag === "function") {
    window.gtag("event", name, clean);
    return;
  }
  // gtag.js not loaded yet: queue in the same format gtag uses ([command, name, params]).
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(["event", name, clean]);
}

const ATTRIBUTION_KEY = "cropplot-attribution";

// Reads the first-touch attribution saved by AttributionCapture (lib/growth.ts)
// and maps it to GA4 user properties (max 36 chars per value for standard properties).
export function attributionUserProperties(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(ATTRIBUTION_KEY);
    if (!raw) return {};
    const touch = JSON.parse(raw) as Record<string, unknown>;
    const pick = (key: string) => {
      const value = touch[key];
      return typeof value === "string" && value ? value.slice(0, 36) : undefined;
    };
    let referrerHost: string | undefined;
    const referrer = pick("referrer");
    if (referrer) {
      try {
        referrerHost = new URL(referrer).hostname;
      } catch {
        referrerHost = undefined;
      }
    }
    const props: Record<string, string | undefined> = {
      ft_source: pick("source"),
      ft_medium: pick("medium"),
      ft_campaign: pick("campaign"),
      ft_content: pick("content"),
      ft_ref_code: pick("code"),
      ft_referrer: referrerHost,
      ft_landing: pick("landing_path"),
    };
    const out: Record<string, string> = {};
    for (const [key, value] of Object.entries(props)) if (value) out[key] = value;
    return out;
  } catch {
    return {};
  }
}
