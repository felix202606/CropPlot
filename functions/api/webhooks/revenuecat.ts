import { routeLifecycleEmail, type LifecycleContext } from "../../../lib/email/lifecycle-router";
import {
  APP_RATE,
  agentCode,
  claimWebhookEvent,
  isUuid,
  mirrorStatus,
  recordPayout,
  releaseWebhookEvent,
  rememberReferral,
  writeProfileSubscription,
  type PaidStatus,
  type PaymentProvider,
  type PlanInterval,
} from "../../lib/billing";
import type { Env } from "../../lib/env";
import { isoFromUnixMillis } from "../../../lib/subscription";
import { mirrorSubscription } from "../../lib/crm";
import { profileIdByEmail } from "../../lib/supabase";

type RevenueCatEvent = {
  id?: string;
  type?: string;
  app_user_id?: string;
  original_app_user_id?: string;
  product_id?: string;
  store?: string;
  price?: number;
  transaction_id?: string;
  period_type?: string;
  expiration_at_ms?: number | null;
  subscriber_attributes?: Record<string, { value?: string } | undefined>;
};

const HANDLED = new Set(["INITIAL_PURCHASE", "RENEWAL", "CANCELLATION", "EXPIRATION", "BILLING_ISSUE"]);

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return mismatch === 0;
}

function provider(store: string | undefined): PaymentProvider {
  if (store === "APP_STORE" || store === "MAC_APP_STORE") return "apple";
  if (store === "PLAY_STORE") return "google";
  return "apple";
}

function interval(productId: string | undefined): PlanInterval | null {
  const id = (productId ?? "").toLowerCase();
  if (id.includes("month")) return "monthly";
  if (id.includes("year") || id.includes("annual")) return "annual";
  return null;
}

function expirationMs(event: RevenueCatEvent) {
  const value = event.expiration_at_ms;
  if (value == null || !Number.isFinite(value) || value <= 0) return null;
  return value < 1e12 ? value * 1000 : value;
}

function periodEnd(event: RevenueCatEvent) {
  return isoFromUnixMillis(event.expiration_at_ms);
}

function statusFor(event: RevenueCatEvent, now = Date.now()): PaidStatus {
  const end = expirationMs(event);
  const open = end == null || end > now;
  if (event.type === "EXPIRATION") return "expired";
  if (event.type === "CANCELLATION") return open ? "canceled" : "expired";
  if (event.type === "BILLING_ISSUE") return open ? "active" : "expired";
  if (
    event.type === "INITIAL_PURCHASE" &&
    (event.period_type === "TRIAL" || (event.product_id ?? "").toLowerCase().includes("trial"))
  ) {
    return "trialing";
  }
  return open ? "active" : "expired";
}

export async function onRequestPost(context: { request: Request; env: Env }) {
  const { env, request } = context;
  if (!env.REVENUECAT_WEBHOOK_AUTH || !env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    return new Response("RevenueCat is not configured", { status: 503 });
  }
  const header = request.headers.get("Authorization") ?? "";
  if (!safeEqual(header, env.REVENUECAT_WEBHOOK_AUTH)) return new Response("Unauthorized", { status: 401 });

  const body = (await request.json()) as { event?: RevenueCatEvent };
  const event = body.event;
  if (!event?.type || event.type === "TEST") return new Response("ok");
  if (!HANDLED.has(event.type)) return new Response("ok");
  if (event.store === "STRIPE" || event.store === "RC_BILLING") return new Response("ok");

  const eventId = event.id ?? `${event.type}:${event.transaction_id ?? event.app_user_id ?? "unknown"}`;
  const claimed = await claimWebhookEvent(env, eventId, "revenuecat", event.type);
  if (!claimed) return new Response("ok");

  try {
    await handle(env, event);
    return new Response("ok");
  } catch (error) {
    await releaseWebhookEvent(env, eventId);
    return new Response(error instanceof Error ? error.message : "Webhook failed", { status: 500 });
  }
}

async function triggerLifecycleEmail(env: Env, lifecycle: LifecycleContext, notice?: "billing_issue") {
  try {
    await routeLifecycleEmail({ env, ...lifecycle, notice });
  } catch (error) {
    console.error(
      JSON.stringify({
        msg: "lifecycle email failed",
        user_id: lifecycle.userId,
        status: lifecycle.newStatus,
        notice: notice ?? null,
        error: error instanceof Error ? error.message : "unknown",
      }),
    );
  }
}

async function handle(env: Env, event: RevenueCatEvent) {
  const rawUser = event.app_user_id || event.original_app_user_id || "";
  const emailAttr = event.subscriber_attributes?.["$email"]?.value;
  const userId = isUuid(rawUser) ? rawUser : emailAttr ? await profileIdByEmail(env, emailAttr) : null;
  if (!userId) return;

  const referral =
    event.subscriber_attributes?.referred_by_code?.value ??
    event.subscriber_attributes?.cp_ref?.value ??
    null;
  await rememberReferral(env, userId, agentCode(referral));

  const status = statusFor(event);
  const end = periodEnd(event);
  const store = provider(event.store);
  const lifecycle = await writeProfileSubscription(env, userId, {
    subscription_status: status,
    plan_interval: interval(event.product_id),
    payment_provider: store,
    current_period_end: end,
  });
  if (!lifecycle) return;
  if (emailAttr) lifecycle.email = emailAttr;
  await triggerLifecycleEmail(env, lifecycle, event.type === "BILLING_ISSUE" ? "billing_issue" : undefined);

  const email = lifecycle.email;
  if (email) {
    await mirrorSubscription(env, {
      email,
      user_id: userId,
      provider: store,
      provider_subscription_id: event.transaction_id ?? event.id ?? null,
      plan_id: event.product_id ?? null,
      status: mirrorStatus(status, end),
      amount_usd: typeof event.price === "number" ? event.price : null,
      current_period_end: end,
    });
  }

  const grossCents = typeof event.price === "number" ? Math.round(event.price * 100) : 0;
  const paidEvent = event.type === "INITIAL_PURCHASE" || event.type === "RENEWAL";
  const payoutId = event.transaction_id || event.id;
  if (paidEvent && grossCents > 0 && payoutId) {
    await recordPayout(env, {
      userId,
      provider: store,
      eventId: `rc:${payoutId}`,
      grossCents,
      ratePercent: APP_RATE,
    });
  }
}
