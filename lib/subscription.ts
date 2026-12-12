export type SubscriptionStatus = "free" | "trialing" | "active" | "canceled" | "expired";

// Web and the Flutter app both use this. A canceled plan stays Pro until the
// paid period ends, even if the expiry webhook has not arrived yet.
// isPro = active || trialing || (canceled && current_period_end > now)
export function hasProAccess(
  status: string | null | undefined,
  periodEnd: string | null | undefined,
  now = Date.now(),
) {
  return (
    status === "active" ||
    status === "trialing" ||
    (status === "canceled" && !!periodEnd && new Date(periodEnd).getTime() > now)
  );
}

// Stripe sends current_period_end as Unix seconds (10 digits).
export function isoFromUnixSeconds(value: number | null | undefined) {
  if (value == null || !Number.isFinite(value) || value <= 0) return null;
  const millis = value >= 1e12 ? value : value * 1000;
  return new Date(millis).toISOString();
}

// RevenueCat sends expiration_at_ms as Unix milliseconds (13 digits).
export function isoFromUnixMillis(value: number | null | undefined) {
  if (value == null || !Number.isFinite(value) || value <= 0) return null;
  const millis = value < 1e12 ? value * 1000 : value;
  return new Date(millis).toISOString();
}

// A canceled or expired event from the other store must not end a subscription
// that this profile still holds on a different payment_provider.
export function blocksCrossProviderDowngrade(
  current: { payment_provider?: string | null; current_period_end?: string | null } | null,
  incoming: { subscription_status: string; payment_provider?: string | null },
  now = Date.now(),
) {
  if (incoming.subscription_status !== "canceled" && incoming.subscription_status !== "expired") return false;
  const stored = current?.payment_provider;
  const incomingProvider = incoming.payment_provider;
  if (!stored || !incomingProvider) return false;
  const providerMismatch = stored !== incomingProvider;
  const end = current?.current_period_end ? new Date(current.current_period_end).getTime() : Number.NaN;
  const periodOpenOnOtherChannel = providerMismatch && Number.isFinite(end) && end > now;
  return providerMismatch || periodOpenOnOtherChannel;
}
