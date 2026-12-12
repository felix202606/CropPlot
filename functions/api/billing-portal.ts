import { sbGet, sbPatch } from "../lib/crm";
import type { Env } from "../lib/env";
import { stripeLocale } from "../lib/locale";
import { stripeForm, stripeGet } from "../lib/stripe";
import { subscriptionCustomerByEmail, userFromAccessToken } from "../lib/supabase";

// Dashboard configuration "CropPlot" customer portal.
const PORTAL_CONFIGURATION = "bpc_1UlMm3FmNUEGtKZAFTYKeOpG";

type PortalBody = { locale?: string };

export async function onRequestGet(context: { request: Request; env: Env }) {
  const result = await openPortal(context.request, context.env);
  if (result instanceof Response) return result;
  return Response.redirect(result.url, 303);
}

export async function onRequestPost(context: { request: Request; env: Env }) {
  const result = await openPortal(context.request, context.env);
  if (result instanceof Response) return result;
  return Response.json({ url: result.url });
}

async function openPortal(request: Request, env: Env) {
  const origin = new URL(request.url).origin;
  if (!env.STRIPE_SECRET_KEY) return Response.json({ error: "Stripe is not configured" }, { status: 503 });

  const token = request.headers.get("Authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  const user = token ? await userFromAccessToken(env, token) : null;
  if (!user?.email) return Response.json({ error: "Sign in required" }, { status: 401 });

  const body = request.method === "POST" ? ((await request.json().catch(() => null)) as PortalBody | null) : null;
  const locale = stripeLocale(body?.locale || request.headers.get("Accept-Language"));

  try {
    const customerId = await stripeCustomer(env, user.id, user.email, locale);
    const session = (await stripeForm(
      env.STRIPE_SECRET_KEY,
      "billing_portal/sessions",
      new URLSearchParams({
        customer: customerId,
        return_url: `${origin}/account/`,
        configuration: env.STRIPE_PORTAL_CONFIGURATION || PORTAL_CONFIGURATION,
        locale,
      }),
    )) as { url?: string };
    if (!session.url) return Response.json({ error: "Stripe did not return a portal URL" }, { status: 502 });
    return { url: session.url };
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Portal failed" }, { status: 502 });
  }
}

async function stripeCustomer(env: Env, userId: string, email: string, locale: string) {
  const secret = env.STRIPE_SECRET_KEY as string;
  const profile = await sbGet<{ stripe_customer_id: string | null }>(
    env,
    `profiles?id=eq.${userId}&select=stripe_customer_id&limit=1`,
  );
  let customerId = profile[0]?.stripe_customer_id ?? null;
  if (!customerId) customerId = await subscriptionCustomerByEmail(env, email);
  if (!customerId) {
    const existing = (await stripeGet(secret, `customers?email=${encodeURIComponent(email)}&limit=1`)) as {
      data?: { id: string }[];
    };
    customerId = existing.data?.[0]?.id ?? null;
  }
  if (!customerId) {
    const created = (await stripeForm(
      secret,
      "customers",
      new URLSearchParams({
        email,
        "metadata[supabase_user_id]": userId,
        ...(locale === "auto" ? {} : { "preferred_locales[0]": locale }),
      }),
    )) as { id?: string };
    if (!created.id) throw new Error("Stripe did not return a customer");
    customerId = created.id;
  } else if (locale !== "auto") {
    await stripeForm(secret, `customers/${customerId}`, new URLSearchParams({ "preferred_locales[0]": locale })).catch(
      () => undefined,
    );
  }
  await sbPatch(env, "profiles", `id=eq.${userId}`, { stripe_customer_id: customerId });
  return customerId;
}
