"use client";

import { attributionUserProperties, trackEvent } from "@/lib/analytics";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

function planFromText(text: string) {
  const t = text.toLowerCase();
  if (t.includes("free") || t.includes("get the app")) return "free";
  if (t.includes("annual") || t.includes("year")) return "annual";
  if (t.includes("month")) return "monthly";
  return undefined;
}

// One delegated click listener for the whole site, plus a pricing-section view observer.
export function AnalyticsEvents() {
  const pathname = usePathname();

  // First-touch attribution -> GA4 user properties.
  useEffect(() => {
    if (pathname?.startsWith("/admin")) return;
    const props = attributionUserProperties();
    if (Object.keys(props).length === 0) return;
    if (typeof window.gtag === "function") window.gtag("set", "user_properties", props);
    else {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push(["set", "user_properties", props]);
    }
  }, [pathname]);

  // Click tracking.
  useEffect(() => {
    function onClick(event: MouseEvent) {
      const target = event.target as Element | null;
      // Store badges are plain "Coming soon" spans for now (no store link yet).
      const badge = target?.closest?.("[data-store]") as HTMLElement | null;
      if (badge) {
        const store = badge.getAttribute("data-store");
        trackEvent(store === "google_play" ? "google_play_click" : "app_store_click", {
          link_text: (badge.textContent || "").replace(/\s+/g, " ").trim().slice(0, 100),
        });
        return;
      }
      const anchor = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute("href") || "";
      const text = (anchor.textContent || "").replace(/\s+/g, " ").trim().slice(0, 100);

      if (href.startsWith("mailto:")) {
        trackEvent("support_email_click", { link_text: text });
        return;
      }

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      const host = url.hostname.replace(/^www\./, "");
      if (host === "apps.apple.com" || host === "itunes.apple.com") {
        trackEvent("app_store_click", { link_url: url.href, link_text: text });
        return;
      }
      if (host === "play.google.com") {
        trackEvent("google_play_click", { link_url: url.href, link_text: text });
        return;
      }

      const sameSite = host === window.location.hostname.replace(/^www\./, "") || host === "cropplot.com";
      if (!sameSite && /^https?:$/.test(url.protocol)) {
        trackEvent("outbound_click", { link_url: url.href, link_domain: host, link_text: text });
        return;
      }

      if (url.hash === "#download") {
        trackEvent("download_click", { link_text: text });
      }

      const planCard = anchor.closest("[data-plan]");
      if (planCard) {
        trackEvent("pricing_plan_click", {
          plan: planCard.getAttribute("data-plan") || planFromText(text),
          link_text: text,
        });
      }
    }

    function onSubmit(event: SubmitEvent) {
      const form = event.target as HTMLFormElement | null;
      if (form?.getAttribute("action") === "/quiz/") trackEvent("season_search");
    }

    document.addEventListener("click", onClick, true);
    document.addEventListener("submit", onSubmit, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("submit", onSubmit, true);
    };
  }, []);

  // Pricing view (once per page view).
  useEffect(() => {
    if (pathname?.startsWith("/admin")) return;
    const section =
      document.getElementById("pricing") ||
      (pathname?.startsWith("/pricing") ? document.querySelector("main") : null);
    if (!section) return;
    let sent = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (sent || !entries.some((entry) => entry.isIntersecting)) return;
        sent = true;
        trackEvent("pricing_view", { page_path: pathname || "/" });
        observer.disconnect();
      },
      { threshold: 0.3 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
