import { activeAgent, agentCode, rememberReferral, winbackOfferActive } from "../lib/billing";
import { sbGet } from "../lib/crm";
import type { Env } from "../lib/env";
import { stripeLocale } from "../lib/locale";
import { stripeForm } from "../lib/stripe";
import { subscriptionCustomerByEmail, userFromAccessToken } from "../lib/supabase";

const PRICE_MONTHLY = "price_1UlLqvFmNUEGtKZAFXEYQMf2";
const PRICE_ANNUAL = "price_1UlLkBFmNUEGtKZA9DjbcDUE";

// Stable label so Checkout sessions can be compared in the Stripe Dashboard.
const INTEGRATION_ID = "cropplot_pro_mnvqplrx";

export async function onRequestGet(context: { request: Request; env: Env }) {
  const origin = new URL(context.request.url).origin;
  const { env } = context;

  const priceId = env.STRIPE_PRICE_ANNUAL || env.STRIPE_PRICE_ID || PRICE_ANNUAL;
  if (!env.STRIPE_SECRET_KEY || !priceId) {
    return Response.redirect(`${origin}/subscribe/unavailable/`, 302);
  }

  const body = new URLSearchParams({
    mode: "subscription",
    cancel_url: `${origin}/pricing/`,
    allow_promotion_codes: "true",
    "line_items[0][price]": priceId,
    "line_items[0][quantity]": "1",
    integration_identifier: INTEGRATION_ID,
    "subscription_data[billing_mode][type]": "flexible",
    "subscription_data[metadata][product]": "cropplot_pro",
    locale: stripeLocale(context.request.headers.get("Accept-Language")),
  });

  // Stripe replaces this token only when the braces are not percent-encoded.
  const success = `${encodeURIComponent(`${origin}/subscribe/success/?session_id=`)}{CHECKOUT_SESSION_ID}`;
  const encoded = `${body.toString()}&success_url=${success}`;

  try {
    const session = (await stripeForm(env.STRIPE_SECRET_KEY, "checkout/sessions", encoded)) as { url?: string };
    if (!session.url) return new Response("Stripe did not return a checkout URL", { status: 502 });
    return Response.redirect(session.url, 303);
  } catch (error) {
    return new Response(error instanceof Error ? error.message : "Checkout failed", { status: 502 });
  }
}

type CheckoutBody = {
  priceId?: string;
  interval?: "monthly" | "annual";
  userId?: string;
  userEmail?: string;
  winbackToken?: string;
  referralCode?: string;
  locale?: string;
};

export async function onRequestPost(context: { request: Request; env: Env }) {
  const { env, request } = context;
  const origin = new URL(request.url).origin;
  if (!env.STRIPE_SECRET_KEY || !env.SUPABASE_URL) {
    return Response.json({ error: "Checkout is not configured" }, { status: 503 });
  }

  const token = request.headers.get("Authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  const user = token ? await userFromAccessToken(env, token) : null;
  if (!user) return Response.json({ error: "Sign in required" }, { status: 401 });

  const body = (await request.json().catch(() => null)) as CheckoutBody | null;
  if (body?.userId && body.userId !== user.id) {
    return Response.json({ error: "User does not match the session" }, { status: 403 });
  }

  const annual = env.STRIPE_PRICE_ANNUAL || PRICE_ANNUAL;
  const monthly = env.STRIPE_PRICE_MONTHLY || PRICE_MONTHLY;
  const priceId = resolvePrice(body, monthly, annual);
  if (!priceId) return Response.json({ error: "Unknown price" }, { status: 400 });
  const interval = priceId === monthly ? "monthly" : "annual";

  const referral = agentCode(body?.referralCode);
  if (referral && !env.SUPABASE_SERVICE_ROLE_KEY) {
    return Response.json({ error: "Checkout is not configured" }, { status: 503 });
  }
  let agentActive = false;
  if (referral) {
    try {
      agentActive = await activeAgent(env, referral);
    } catch (error) {
      return Response.json({ error: error instanceof Error ? error.message : "Agent lookup failed" }, { status: 502 });
    }
  }
  let coupon: string | null = null;
  let winbackToken: string | null = null;
  if (interval === "annual" && body?.winbackToken) {
    try {
      const valid = await winbackOfferActive(env, user.id, body.winbackToken);
      if (!valid) return Response.json({ error: "Win-back offer is not valid" }, { status: 400 });
    } catch (error) {
      return Response.json({ error: error instanceof Error ? error.message : "Win-back lookup failed" }, { status: 502 });
    }
    winbackToken = body.winbackToken;
    coupon = env.STRIPE_COUPON_WINBACK || "WINBACK_20_OFF";
  } else if (interval === "annual" && agentActive) {
    coupon = env.STRIPE_COUPON_AGENT || "AGENT_10_OFF";
  }

  if (agentActive) await rememberReferral(env, user.id, referral);

  const email = user.email || body?.userEmail;
  if (!email) return Response.json({ error: "Account has no email" }, { status: 400 });

  const savedCustomer = await sbGet<{ stripe_customer_id: string | null }>(
    env,
    `profiles?id=eq.${user.id}&select=stripe_customer_id&limit=1`,
  );
  const customerId = savedCustomer[0]?.stripe_customer_id || (await subscriptionCustomerByEmail(env, email));
  const locale = stripeLocale(body?.locale || request.headers.get("Accept-Language"));

  const params = new URLSearchParams({
    mode: "subscription",
    client_reference_id: user.id,
    cancel_url: `${origin}/pricing/`,
    "line_items[0][price]": priceId,
    "line_items[0][quantity]": "1",
    "metadata[supabase_user_id]": user.id,
    "subscription_data[metadata][supabase_user_id]": user.id,
    "subscription_data[metadata][product]": "cropplot_pro",
    "subscription_data[billing_mode][type]": "flexible",
    locale,
  });
  if (customerId) params.set("customer", customerId);
  else params.set("customer_email", email);
  if (agentActive && referral) {
    params.set("metadata[referred_by_code]", referral);
    params.set("subscription_data[metadata][referred_by_code]", referral);
  }
  if (coupon) params.set("discounts[0][coupon]", coupon);
  if (winbackToken) params.set("metadata[winback_token]", winbackToken);

  const success = `${encodeURIComponent(`${origin}/subscribe/success/?session_id=`)}{CHECKOUT_SESSION_ID}`;
  try {
    const session = (await stripeForm(env.STRIPE_SECRET_KEY, "checkout/sessions", `${params.toString()}&success_url=${success}`)) as {
      url?: string;
    };
    if (!session.url) return Response.json({ error: "Stripe did not return a checkout URL" }, { status: 502 });
    return Response.json({ url: session.url });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Checkout failed" }, { status: 502 });
  }
}

function resolvePrice(body: CheckoutBody | null, monthly: string | undefined, annual: string | undefined) {
  const requested = body?.priceId;
  if (requested && (requested === monthly || requested === annual)) return requested;
  if (body?.interval === "monthly") return monthly ?? null;
  if (body?.interval === "annual" || !body?.interval) return annual ?? null;
  return null;
}
