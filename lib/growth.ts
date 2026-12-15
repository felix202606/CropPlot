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

// A link click is explicit. It replaces whatever code an earlier visit stored,
// then later reads can use localStorage after the query is removed.
export function readStoredReferral() {
  const params = new URLSearchParams(window.location.search);
  const fromUrl = cleanReferral(params.get("ref"));
  if (fromUrl) {
    if (params.get("offer") === "agent") localStorage.setItem("cp_agent_offer", fromUrl);
    else localStorage.removeItem("cp_agent_offer");
    rememberAgentCookie(fromUrl);
    params.delete("ref");
    params.delete("offer");
    const next = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ""}${window.location.hash}`;
    window.history.replaceState(null, "", next);
    return fromUrl;
  }
  return cleanReferral(localStorage.getItem("cp_ref")) ?? cleanReferral(readTouch()?.code ?? null) ?? cleanReferral(cookieValue("cp_ref"));
}

// Only /r/ links set this. A friend invite uses the same ?ref= slot and clears it.
export function agentOfferActive() {
  const code = readStoredReferral();
  return Boolean(code) && localStorage.getItem("cp_agent_offer") === code;
}

export function affiliateLink(code: string) {
  return `https://cropplot.com/r/${code}`;
}

export function rememberVisit() {
  const params = new URLSearchParams(window.location.search);
  const explicit = cleanReferral(params.get("ref"));
  const code = explicit ?? cleanReferral(localStorage.getItem("cp_ref")) ?? cleanReferral(cookieValue("cp_ref"));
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
  for (const key of ["source", "medium", "campaign", "content"] as const) {
    if (!merged[key] && incoming[key]) merged[key] = incoming[key];
  }
  if (code) merged.code = code;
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
  rememberVisit();
  const code = readStoredReferral();
  const touch = { ...(readTouch() ?? blankTouch()), code };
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
  if (code) await client.rpc("claim_referral", { referral_code: code });

  const [{ data: profile }, { count }] = await Promise.all([
    client.from("profiles").select("referral_code").eq("id", userId).maybeSingle(),
    client.from("referrals").select("id", { count: "exact", head: true }).eq("referrer_id", userId),
  ]);
  return {
    code: (profile?.referral_code as string | undefined) ?? "",
    invited: count ?? 0,
  };
}
