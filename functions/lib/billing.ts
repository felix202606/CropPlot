import { blocksCrossProviderDowngrade, hasProAccess, isoFromUnixSeconds } from "../../lib/subscription";
import type { Env } from "./env";
import { mirrorSubscription, sbGet, sbPatch } from "./crm";
import { stripeGet } from "./stripe";
import { profileIdByEmail } from "./supabase";

const encoder = new TextEncoder();

export const STRIPE_RATE = 35;
export const APP_RATE = 25;

type Configured = Env & { SUPABASE_URL: string; SUPABASE_SERVICE_ROLE_KEY: string };

function configured(env: Env): env is Configured {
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

export type PaidStatus = "free" | "trialing" | "active" | "canceled" | "expired";
export type PlanInterval = "monthly" | "annual";
export type PaymentProvider = "apple" | "google" | "stripe";

function hex(bytes: ArrayBuffer) {
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return mismatch === 0;
}

export function agentCode(value: string | null | undefined) {
  const clean = (value ?? "").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 16);
  return clean.length >= 3 ? clean : null;
}

// Win-back token is `${userId}.${expUnix}.${hmac}`. The HMAC is SHA-256 of
// `${userId}.${expUnix}` using WINBACK_TOKEN_SECRET, or the Stripe webhook secret.
export async function winbackValid(token: string, userId: string, secret: string) {
  const [id, exp, sig] = token.split(".");
  if (!id || !exp || !sig || id !== userId) return false;
  const expires = Number(exp);
  if (!Number.isFinite(expires) || expires * 1000 < Date.now()) return false;
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", key, encoder.encode(`${id}.${exp}`));
  return safeEqual(hex(mac), sig);
}

// Returns false when this event was already stored. A later failure deletes the
// row so the platform can retry.
export async function claimWebhookEvent(env: Env, eventId: string, provider: string, eventType: string) {
  if (!configured(env)) throw new Error("Supabase is not configured");
  const res = await fetch(`${env.SUPABASE_URL}/rest/v1/webhook_events`, {
    method: "POST",
    headers: headers(env),
    body: JSON.stringify({ event_id: eventId, provider, event_type: eventType }),
  });
  if (res.ok) return true;
  const text = await res.text();
  if (res.status === 409 || text.includes("23505")) return false;
  throw new Error(`webhook_events insert failed: ${text}`);
}

export async function releaseWebhookEvent(env: Env, eventId: string) {
  if (!configured(env)) return;
  await fetch(`${env.SUPABASE_URL}/rest/v1/webhook_events?event_id=eq.${encodeURIComponent(eventId)}`, {
    method: "DELETE",
    headers: headers(env),
  });
}

export async function rememberReferral(env: Env, userId: string, code: string | null) {
  const referral = agentCode(code);
  if (!referral) return;
  await sbPatch(env, "profiles", `id=eq.${userId}&referred_by_code=is.null`, { referred_by_code: referral });
}

export async function profileBilling(env: Env, userId: string) {
  if (!configured(env)) throw new Error("Supabase is not configured");
  const res = await fetch(
    `${env.SUPABASE_URL}/rest/v1/profiles?id=eq.${userId}&select=subscription_status,payment_provider,current_period_end`,
    { headers: headers(env) },
  );
  if (!res.ok) throw new Error(`Profile lookup failed: ${await res.text()}`);
  const rows = (await res.json()) as {
    subscription_status: PaidStatus | null;
    payment_provider: PaymentProvider | null;
    current_period_end: string | null;
  }[];
  return rows[0] ?? null;
}

// Returns false when a downgrade from the other store was ignored.
export async function writeProfileSubscription(
  env: Env,
  userId: string,
  patch: {
    subscription_status: PaidStatus;
    plan_interval?: PlanInterval | null;
    payment_provider?: PaymentProvider | null;
    current_period_end?: string | null;
    stripe_customer_id?: string | null;
  },
) {
  if (
    blocksCrossProviderDowngrade(await profileBilling(env, userId), {
      subscription_status: patch.subscription_status,
      payment_provider: patch.payment_provider,
    })
  ) {
    console.log(
      JSON.stringify({
        msg: "ignored cross-provider downgrade",
        user_id: userId,
        incoming_status: patch.subscription_status,
        incoming_provider: patch.payment_provider ?? null,
        incoming_period_end: patch.current_period_end ?? null,
      }),
    );
    return false;
  }

  const body: Record<string, string | null> = { subscription_status: patch.subscription_status };
  if (patch.plan_interval !== undefined) body.plan_interval = patch.plan_interval;
  if (patch.payment_provider !== undefined) body.payment_provider = patch.payment_provider;
  if (patch.current_period_end !== undefined) body.current_period_end = patch.current_period_end;
  if (patch.stripe_customer_id) body.stripe_customer_id = patch.stripe_customer_id;
  await sbPatch(env, "profiles", `id=eq.${userId}`, body);
  // TODO: Trigger lifecycle email
  return true;
}

export async function activeAgent(env: Env, code: string | null) {
  const referral = agentCode(code);
  if (!referral || !configured(env)) return false;
  const filter = `status=eq.active&or=(code.eq.${referral},slug.eq.${referral})&select=id&limit=1`;
  const res = await fetch(`${env.SUPABASE_URL}/rest/v1/agents?${filter}`, { headers: headers(env) });
  if (!res.ok) throw new Error(`Agent lookup failed: ${await res.text()}`);
  const rows = (await res.json()) as { id: string }[];
  return rows.length > 0;
}

// The installed app still reads subscriptions. Keep that row entitled while a
// canceled plan is inside the paid period, and store the precise status on profiles.
export function mirrorStatus(status: PaidStatus, periodEnd: string | null): "trialing" | "active" | "expired" {
  if (!hasProAccess(status, periodEnd)) return "expired";
  return status === "trialing" ? "trialing" : "active";
}

export async function recordPayout(
  env: Env,
  args: { userId: string; provider: PaymentProvider; eventId: string; grossCents: number; ratePercent: number },
) {
  if (!configured(env) || args.grossCents <= 0) return;
  const res = await fetch(`${env.SUPABASE_URL}/rest/v1/rpc/record_agent_payout`, {
    method: "POST",
    headers: headers(env),
    body: JSON.stringify({
      p_user_id: args.userId,
      p_provider: args.provider,
      p_event_id: args.eventId,
      p_gross_cents: args.grossCents,
      p_rate_percent: args.ratePercent,
    }),
  });
  if (!res.ok) throw new Error(`record_agent_payout failed: ${await res.text()}`);
}

type StripePrice = { id?: string; unit_amount?: number | null; recurring?: { interval?: string } };

export type StripeSubscription = {
  id: string;
  customer: string | { id?: string };
  status: string;
  cancel_at_period_end?: boolean;
  current_period_end?: number;
  metadata?: Record<string, string>;
  items?: { data?: { price?: StripePrice; current_period_end?: number }[] };
};

export function stripeCustomerId(sub: StripeSubscription) {
  return typeof sub.customer === "string" ? sub.customer : (sub.customer?.id ?? null);
}

export function stripePeriodEnd(sub: StripeSubscription) {
  const unix = sub.current_period_end ?? sub.items?.data?.[0]?.current_period_end;
  return isoFromUnixSeconds(unix);
}

export function stripeInterval(sub: StripeSubscription): PlanInterval | null {
  const interval = sub.items?.data?.[0]?.price?.recurring?.interval;
  if (interval === "month") return "monthly";
  if (interval === "year") return "annual";
  return null;
}

export function stripeLifecycle(sub: StripeSubscription, now = Date.now()): PaidStatus {
  const end = stripePeriodEnd(sub);
  const endsLater = end != null && new Date(end).getTime() > now;
  if (sub.status === "trialing") return "trialing";
  if (sub.status === "active" && sub.cancel_at_period_end) return "canceled";
  if (sub.status === "active") return "active";
  if (sub.status === "canceled") return endsLater ? "canceled" : "expired";
  if (sub.status === "past_due" || sub.status === "unpaid") return endsLater ? "canceled" : "expired";
  return "expired";
}

export async function loadStripeSubscription(secret: string, subscriptionId: string) {
  return (await stripeGet(secret, `subscriptions/${subscriptionId}`)) as StripeSubscription;
}

export async function profileEmail(env: Env, userId: string) {
  const rows = await sbGet<{ email: string | null }>(env, `profiles?id=eq.${userId}&select=email`);
  return rows[0]?.email ?? null;
}

export function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export async function syncStripeSubscription(
  env: Env,
  sub: StripeSubscription,
  extras: { email?: string | null; userId?: string | null } = {},
) {
  const meta = sub.metadata ?? {};
  let userId = extras.userId ?? (meta.supabase_user_id && isUuid(meta.supabase_user_id) ? meta.supabase_user_id : null);
  let email = extras.email ?? null;
  if (!email && userId) email = await profileEmail(env, userId);
  const customerId = stripeCustomerId(sub);
  if (!email && customerId && env.STRIPE_SECRET_KEY) {
    const customer = (await stripeGet(env.STRIPE_SECRET_KEY, `customers/${customerId}`)) as { email?: string | null };
    email = customer.email ?? null;
  }
  if (!userId && email) userId = await profileIdByEmail(env, email);
  if (!userId) return null;

  const status = stripeLifecycle(sub);
  const periodEnd = stripePeriodEnd(sub);
  await rememberReferral(env, userId, meta.referred_by_code ?? null);
  const applied = await writeProfileSubscription(env, userId, {
    subscription_status: status,
    plan_interval: stripeInterval(sub),
    payment_provider: "stripe",
    current_period_end: periodEnd,
    stripe_customer_id: customerId,
  });
  if (!applied) return null;

  if (email) {
    const price = sub.items?.data?.[0]?.price;
    await mirrorSubscription(env, {
      email,
      user_id: userId,
      provider: "stripe",
      provider_subscription_id: sub.id,
      plan_id: price?.id ?? null,
      status: mirrorStatus(status, periodEnd),
      amount_usd: price?.unit_amount != null ? price.unit_amount / 100 : null,
      current_period_end: periodEnd,
    });
  }
  return userId;
}
