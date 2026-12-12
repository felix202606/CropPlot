import Stripe from "stripe";

// Workers have no Node crypto sync APIs. constructEventAsync with SubtleCrypto
// is the verification path that does not 500 on Cloudflare.
export async function constructStripeEvent(rawBody: string, signature: string, secret: string) {
  return Stripe.webhooks.constructEventAsync(
    rawBody,
    signature,
    secret,
    undefined,
    Stripe.createSubtleCryptoProvider(),
  );
}

const STRIPE_VERSION = "2026-10-28.endive";

export async function stripeForm(secretKey: string, path: string, body: URLSearchParams | string) {
  const response = await fetch(`https://api.stripe.com/v1/${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/x-www-form-urlencoded",
      "Stripe-Version": STRIPE_VERSION,
    },
    body: typeof body === "string" ? body : body.toString(),
  });
  const json = (await response.json()) as { error?: { message?: string } };
  if (!response.ok) throw new Error(json.error?.message ?? `Stripe ${path} failed`);
  return json;
}

export async function stripeGet(secretKey: string, path: string) {
  const response = await fetch(`https://api.stripe.com/v1/${path}`, {
    headers: { Authorization: `Bearer ${secretKey}`, "Stripe-Version": STRIPE_VERSION },
  });
  const json = (await response.json()) as { error?: { message?: string } };
  if (!response.ok) throw new Error(json.error?.message ?? `Stripe ${path} failed`);
  return json;
}
