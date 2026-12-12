import {
  claimWebhookEvent,
  loadStripeSubscription,
  recordPayout,
  releaseWebhookEvent,
  STRIPE_RATE,
  syncStripeSubscription,
  writeProfileSubscription,
  type StripeSubscription,
} from "../../lib/billing";
import type { Env } from "../../lib/env";
import { refundAffiliateCommission } from "../../lib/crm";
import { constructStripeEvent, stripeGet } from "../../lib/stripe";
import { profileIdByEmail } from "../../lib/supabase";

type StripeEvent = { id?: string; type: string; data: { object: Record<string, unknown> } };

function subscriptionIdFromInvoice(invoice: Record<string, unknown>) {
  if (typeof invoice.subscription === "string") return invoice.subscription;
  const parent = invoice.parent as { subscription_details?: { subscription?: string } } | undefined;
  const nested = parent?.subscription_details?.subscription;
  return typeof nested === "string" ? nested : null;
}

async function customerFromCharge(env: Env, chargeId: string) {
  if (!env.STRIPE_SECRET_KEY) return null;
  const charge = (await stripeGet(env.STRIPE_SECRET_KEY, `charges/${chargeId}`)) as { customer?: string | null };
  return typeof charge.customer === "string" ? charge.customer : null;
}

async function emailForCustomer(env: Env, customerId: string) {
  if (!env.STRIPE_SECRET_KEY) return null;
  const customer = (await stripeGet(env.STRIPE_SECRET_KEY, `customers/${customerId}`)) as { email?: string | null };
  return customer.email ?? null;
}

export async function onRequestPost(context: { request: Request; env: Env }) {
  const { env, request } = context;
  if (!env.STRIPE_SECRET_KEY || !env.STRIPE_WEBHOOK_SECRET || !env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    return new Response("Stripe is not configured", { status: 503 });
  }

  const rawBody = await request.text();
  const signature = request.headers.get("Stripe-Signature") ?? "";
  let event: StripeEvent;
  try {
    event = (await constructStripeEvent(rawBody, signature, env.STRIPE_WEBHOOK_SECRET)) as StripeEvent;
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }
  const eventId = event.id ?? `${event.type}:${JSON.stringify(event.data.object).slice(0, 80)}`;
  const claimed = await claimWebhookEvent(env, eventId, "stripe", event.type);
  if (!claimed) return new Response("ok");

  try {
    await handle(env, event);
    return new Response("ok");
  } catch (error) {
    await releaseWebhookEvent(env, eventId);
    return new Response(error instanceof Error ? error.message : "Webhook failed", { status: 500 });
  }
}

async function handle(env: Env, event: StripeEvent) {
  const object = event.data.object;
  const secret = env.STRIPE_SECRET_KEY as string;

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const userId = (object.client_reference_id as string | undefined) ?? metadataUser(object);
    const email =
      (object.customer_details as { email?: string } | undefined)?.email ??
      (object.customer_email as string | undefined);
    const subscriptionId = object.subscription as string | undefined;
    if (object.payment_status !== "unpaid" && subscriptionId) {
      const subscription = await loadStripeSubscription(secret, subscriptionId);
      await syncStripeSubscription(env, subscription, { email, userId });
    }
    return;
  }

  if (event.type === "invoice.paid") {
    const subscriptionId = subscriptionIdFromInvoice(object);
    if (!subscriptionId) return;
    const email = object.customer_email as string | undefined;
    const subscription = await loadStripeSubscription(secret, subscriptionId);
    const userId = await syncStripeSubscription(env, subscription, { email, userId: metadataUser(object) });
    const paid = typeof object.amount_paid === "number" ? object.amount_paid : 0;
    const invoiceId = typeof object.id === "string" ? object.id : event.id;
    if (userId && paid > 0 && invoiceId) {
      await recordPayout(env, {
        userId,
        provider: "stripe",
        eventId: `stripe:${invoiceId}`,
        grossCents: paid,
        ratePercent: STRIPE_RATE,
      });
    }
    return;
  }

  if (event.type === "customer.subscription.updated") {
    await syncStripeSubscription(env, object as unknown as StripeSubscription);
    return;
  }

  if (event.type === "customer.subscription.deleted") {
    const subscription = object as unknown as StripeSubscription;
    await syncStripeSubscription(env, {
      ...subscription,
      status: "canceled",
      cancel_at_period_end: false,
      current_period_end: 1,
    });
    return;
  }

  if (event.type === "charge.refunded" || event.type === "charge.dispute.created") {
    const customerId =
      (object.customer as string | undefined) ??
      (typeof object.charge === "string" ? await customerFromCharge(env, object.charge) : null);
    if (!customerId) return;
    const email = await emailForCustomer(env, customerId);
    const userId = email ? await profileIdByEmail(env, email) : null;
    if (userId) {
      const applied = await writeProfileSubscription(env, userId, {
        subscription_status: "expired",
        payment_provider: "stripe",
      });
      if (applied) await refundAffiliateCommission(env, userId);
    }
  }
}

function metadataUser(object: Record<string, unknown>) {
  const metadata = object.metadata as { supabase_user_id?: string } | undefined;
  return metadata?.supabase_user_id;
}
