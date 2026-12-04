import type { Env } from "../../lib/env";
import {
  creditAffiliateCommission,
  crmConfigured,
  emailForUser,
  mirrorSubscription,
} from "../../lib/crm";

type RcEvent = {
  type: string;
  app_user_id?: string;
  original_app_user_id?: string;
  product_id?: string;
  store?: string;
  period_type?: string;
  expiration_at_ms?: number;
  price?: number;
  price_in_purchased_currency?: number;
  transaction_id?: string;
  original_transaction_id?: string;
  subscriber_attributes?: Record<string, { value?: string }>;
};

function providerFor(store?: string): "stripe" | "apple" | "google" | "manual" {
  switch (store) {
    case "APP_STORE":
    case "MAC_APP_STORE":
      return "apple";
    case "PLAY_STORE":
      return "google";
    case "STRIPE":
    case "RC_BILLING":
      return "stripe";
    default:
      return "manual";
  }
}

function statusFor(event: RcEvent): string | null {
  switch (event.type) {
    case "TEST":
      return null; // ignore test pings
    case "EXPIRATION":
    case "SUBSCRIPTION_PAUSED":
      return "expired";
    case "BILLING_ISSUE":
      return "past_due";
    case "CANCELLATION": {
      // Auto-renew off; access stays until the period ends.
      const end = event.expiration_at_ms ?? 0;
      return end > Date.now() ? "active" : "expired";
    }
    default:
      return event.period_type === "TRIAL" ? "trialing" : "active";
  }
}

export async function onRequestPost(context: { request: Request; env: Env }) {
  const { env, request } = context;

  if (!env.REVENUECAT_WEBHOOK_AUTH || !crmConfigured(env)) {
    return new Response("RevenueCat webhook is not configured", { status: 503 });
  }

  const auth = request.headers.get("Authorization") ?? "";
  if (auth !== env.REVENUECAT_WEBHOOK_AUTH) {
    return new Response("Invalid authorization", { status: 401 });
  }

  const payload = (await request.json().catch(() => null)) as { event?: RcEvent } | null;
  const event = payload?.event;
  if (!event) return new Response("No event", { status: 400 });

  const status = statusFor(event);
  if (!status) return new Response("ok"); // ignored event type

  const userId = event.app_user_id && isUuid(event.app_user_id) ? event.app_user_id : null;
  const email =
    event.subscriber_attributes?.["$email"]?.value ?? (userId ? await emailForUser(env, userId) : null);

  if (!email) return new Response("ok"); // cannot attach to a CropPlot account yet

  const provider = providerFor(event.store);
  const amount = event.price_in_purchased_currency ?? event.price ?? null;
  const active = status === "active" || status === "trialing";

  const subscriptionId = await mirrorSubscription(env, {
    email,
    user_id: userId,
    provider,
    provider_subscription_id: event.original_transaction_id ?? event.transaction_id ?? null,
    rc_app_user_id: event.app_user_id ?? null,
    plan_id: event.product_id ?? null,
    status,
    amount_usd: amount,
    current_period_end: event.expiration_at_ms ? new Date(event.expiration_at_ms).toISOString() : null,
  });

  await creditAffiliateCommission(env, {
    referredUserId: userId,
    subscriptionId,
    amountUsd: amount,
    active,
  });

  return new Response("ok");
}

function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}
