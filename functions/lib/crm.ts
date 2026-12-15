import { hasProAccess } from "../../lib/subscription";
import type { Env } from "./env";

type Configured = Env & { SUPABASE_URL: string; SUPABASE_SERVICE_ROLE_KEY: string };

export function crmConfigured(env: Env): env is Configured {
  return Boolean(env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY);
}

function headers(env: Configured, extra?: Record<string, string>) {
  return {
    apikey: env.SUPABASE_SERVICE_ROLE_KEY,
    Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
    "Content-Type": "application/json",
    ...extra,
  };
}

export async function sbGet<T>(env: Env, path: string): Promise<T[]> {
  if (!crmConfigured(env)) return [];
  const res = await fetch(`${env.SUPABASE_URL}/rest/v1/${path}`, { headers: headers(env) });
  if (!res.ok) return [];
  return (await res.json()) as T[];
}

export async function sbInsert(env: Env, table: string, row: unknown) {
  if (!crmConfigured(env)) return;
  const res = await fetch(`${env.SUPABASE_URL}/rest/v1/${table}`, {
    method: "POST",
    headers: headers(env),
    body: JSON.stringify(row),
  });
  if (!res.ok) throw new Error(`Supabase insert ${table} failed: ${await res.text()}`);
}

export async function sbPatch(env: Env, table: string, filter: string, patch: unknown) {
  if (!crmConfigured(env)) return;
  const res = await fetch(`${env.SUPABASE_URL}/rest/v1/${table}?${filter}`, {
    method: "PATCH",
    headers: headers(env),
    body: JSON.stringify(patch),
  });
  if (!res.ok) throw new Error(`Supabase patch ${table} failed: ${await res.text()}`);
}

// Returns the admin's user id when the access token belongs to an admin, else null.
export async function adminFromToken(env: Env, token: string): Promise<string | null> {
  if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) return null;
  const userRes = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: env.SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` },
  });
  if (!userRes.ok) return null;
  const user = (await userRes.json()) as { id?: string };
  if (!user.id) return null;
  const rows = await sbGet<{ role: string }>(env, `profiles?id=eq.${user.id}&select=role`);
  return rows[0]?.role === "admin" ? user.id : null;
}

export async function emailForUser(env: Env, userId: string): Promise<string | null> {
  const rows = await sbGet<{ email: string | null }>(env, `profiles?id=eq.${userId}&select=email`);
  return rows[0]?.email ?? null;
}

// Mirror a subscription from any provider into the one subscriptions row keyed
// by email. Falls back to insert when no row exists yet.
export async function mirrorSubscription(
  env: Env,
  row: {
    email: string;
    user_id: string | null;
    provider: "stripe" | "apple" | "google" | "manual";
    provider_subscription_id?: string | null;
    rc_app_user_id?: string | null;
    plan_id: string | null;
    status: string;
    amount_usd: number | null;
    current_period_end: string | null;
  },
) {
  if (!crmConfigured(env)) return null;
  const email = row.email.toLowerCase();
  const existing = await sbGet<{ id: string }>(
    env,
    `subscriptions?email=eq.${encodeURIComponent(email)}&select=id&limit=1`,
  );
  const body = {
    ...row,
    email,
    source: row.provider === "manual" ? "manual" : "stripe",
    updated_at: new Date().toISOString(),
  };
  if (existing[0]) {
    await sbPatch(env, "subscriptions", `id=eq.${existing[0].id}`, body);
    return existing[0].id;
  }
  const res = await fetch(`${(env as Configured).SUPABASE_URL}/rest/v1/subscriptions`, {
    method: "POST",
    headers: headers(env as Configured, { Prefer: "return=representation" }),
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Supabase insert subscriptions failed: ${await res.text()}`);
  const inserted = (await res.json()) as { id: string }[];
  return inserted[0]?.id ?? null;
}

// When a referred user's subscription becomes paid, record the affiliate's
// commission on that referral tied to the real subscription + amount.
export async function creditAffiliateCommission(
  env: Env,
  args: { referredUserId: string | null; subscriptionId: string | null; amountUsd: number | null; active: boolean },
) {
  if (!crmConfigured(env) || !args.referredUserId || !args.active) return;
  const referrals = await sbGet<{ id: string; agent_id: string | null; commission_status: string | null }>(
    env,
    `referrals?referred_id=eq.${args.referredUserId}&agent_id=not.is.null&select=id,agent_id,commission_status&limit=1`,
  );
  const referral = referrals[0];
  if (!referral?.agent_id) return;
  if (referral.commission_status === "paid" || referral.commission_status === "refunded") return;

  const agents = await sbGet<{ commission_percent: number }>(
    env,
    `agents?id=eq.${referral.agent_id}&select=commission_percent`,
  );
  const rate = Number(agents[0]?.commission_percent ?? 0);
  const amountCents = Math.round((args.amountUsd ?? 0) * 100);
  const commissionCents = Math.round((amountCents * rate) / 100);

  await sbPatch(env, "referrals", `id=eq.${referral.id}`, {
    commission_cents: commissionCents,
    subscription_id: args.subscriptionId,
    commission_status: "approved",
  });
}

// A refunded charge drops the commission out of the affiliate balance.
export async function refundAffiliateCommission(env: Env, referredUserId: string | null) {
  if (!crmConfigured(env) || !referredUserId) return;
  await sbPatch(env, "agent_payouts", `user_id=eq.${referredUserId}&status=eq.pending`, {
    amount_cents: 0,
    note: "refunded",
  });
}

export async function logMessage(
  env: Env,
  row: {
    channel: "push" | "email";
    audience: string;
    hemisphere: "ALL" | "N" | "S";
    title: string;
    body: string;
    recipient_count: number;
    status: string;
    kind?: string;
    provider?: string;
    detail?: string | null;
  },
) {
  const base = {
    channel: row.channel,
    audience: row.audience,
    hemisphere: row.hemisphere,
    title: row.title,
    body: row.body,
    recipient_count: row.recipient_count,
    status: row.status,
  };
  try {
    await sbInsert(env, "message_logs", {
      ...base,
      kind: row.kind ?? "broadcast",
      provider: row.provider ?? null,
      detail: row.detail ?? null,
    });
  } catch {
    try {
      await sbInsert(env, "message_logs", base);
    } catch {
      // history logging is best-effort
    }
  }
}

// Recipients for a broadcast, filtered by plan audience.
export async function fetchRecipients(
  env: Env,
  audience: "all" | "free" | "pro",
  hemisphere: "ALL" | "N" | "S" = "ALL",
): Promise<{ email: string; fcm_token: string | null; pro: boolean }[]> {
  if (!crmConfigured(env)) return [];
  const profiles = await sbGet<{
    id: string;
    email: string | null;
    fcm_token: string | null;
    hemisphere: string | null;
    subscription_status: string | null;
    current_period_end: string | null;
  }>(
    env,
    "profiles?select=id,email,fcm_token,hemisphere,subscription_status,current_period_end&limit=5000",
  );

  return profiles
    .filter((p) => p.email)
    .filter((p) => hemisphere === "ALL" || p.hemisphere === hemisphere)
    .map((p) => ({
      email: (p.email as string).toLowerCase(),
      fcm_token: p.fcm_token,
      pro: hasProAccess(p.subscription_status, p.current_period_end),
    }))
    .filter((p) => (audience === "all" ? true : audience === "pro" ? p.pro : !p.pro));
}
