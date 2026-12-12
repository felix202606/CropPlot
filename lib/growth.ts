import { browserSupabase } from "@/lib/supabase-browser";

const storageKey = "cropplot-attribution";

export type FirstTouch = {
  source: string | null;
  medium: string | null;
  campaign: string | null;
  content: string | null;
  code: string | null;
  referrer: string | null;
  landing_path: string | null;
};

function blankTouch(): FirstTouch {
  return {
    source: null,
    medium: null,
    campaign: null,
    content: null,
    code: null,
    referrer: null,
    landing_path: null,
  };
}

function cleanReferral(code: string | null) {
  const clean = (code ?? "").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 16);
  return clean.length >= 3 ? clean : null;
}

function rememberAgentCookie(code: string | null) {
  const clean = cleanReferral(code);
  if (!clean) return;
  localStorage.setItem("cp_ref", clean);
  document.cookie = `cp_ref=${clean}; Max-Age=${60 * 60 * 24 * 90}; Path=/; SameSite=Lax`;
}

function cookieValue(name: string) {
  for (const part of document.cookie.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return null;
}

// Static export cannot rely on the checkout request carrying the cookie.
// The pricing button reads this and sends it as referralCode.
export function readStoredReferral() {
  const params = new URLSearchParams(window.location.search);
  return cleanReferral(localStorage.getItem("cp_ref")) ?? cleanReferral(readTouch()?.code ?? null) ?? cleanReferral(cookieValue("cp_ref")) ?? cleanReferral(params.get("ref"));
}

export function affiliateLink(code: string) {
  return `https://cropplot.com/r/${code}`;
}

export function rememberVisit() {
  const params = new URLSearchParams(window.location.search);
  const code =
    cleanReferral(params.get("ref")) ??
    cleanReferral(cookieValue("cp_ref")) ??
    cleanReferral(localStorage.getItem("cp_ref"));
  const incoming: FirstTouch = {
    source: params.get("utm_source"),
    medium: params.get("utm_medium"),
    campaign: params.get("utm_campaign"),
    content: params.get("utm_content"),
    code,
    referrer: document.referrer || null,
    landing_path: `${window.location.pathname}${window.location.search}`,
  };
  const saved = readTouch();
  if (!saved) {
    localStorage.setItem(storageKey, JSON.stringify(incoming));
    rememberAgentCookie(incoming.code);
    return;
  }
  const merged = { ...saved };
  for (const key of ["source", "medium", "campaign", "content", "code"] as const) {
    if (!merged[key] && incoming[key]) merged[key] = incoming[key];
  }
  localStorage.setItem(storageKey, JSON.stringify(merged));
  rememberAgentCookie(merged.code);
}

function readTouch(): FirstTouch | null {
  const raw = localStorage.getItem(storageKey);
  if (!raw) return null;
  try {
    return { ...blankTouch(), ...JSON.parse(raw) };
  } catch {
    return null;
  }
}

export async function syncGrowth(userId: string) {
  const touch = readTouch() ?? blankTouch();
  const client = browserSupabase();
  const inserted = await client.from("attributions").insert({
    user_id: userId,
    source: touch.source,
    medium: touch.medium,
    campaign: touch.campaign,
    content: touch.content,
    referrer: touch.referrer,
    landing_path: touch.landing_path,
    code: touch.code,
  });
  if (inserted.error && inserted.error.code !== "23505") return null;
  if (touch.code) await client.rpc("claim_referral", { referral_code: touch.code });

  const [{ data: profile }, { count }] = await Promise.all([
    client.from("profiles").select("referral_code").eq("id", userId).maybeSingle(),
    client.from("referrals").select("id", { count: "exact", head: true }).eq("referrer_id", userId),
  ]);
  return {
    code: (profile?.referral_code as string | undefined) ?? "",
    invited: count ?? 0,
  };
}
