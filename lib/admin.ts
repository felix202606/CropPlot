import { browserSupabase } from "@/lib/supabase-browser";

// Shared row types for the CRM admin. These mirror the columns added in
// supabase/migrations/20261114000000_crm.sql on top of the base schema.

export type UserRow = {
  id: string;
  email: string | null;
  display_name: string | null;
  role: "user" | "admin";
  referral_code: string;
  usda_zone: string | null;
  hemisphere: "N" | "S" | null;
  unit_system?: "imperial" | "metric" | null;
  ai_credits: number;
  fcm_token: string | null;
  last_active_at?: string | null;
  subscription_status?: string | null;
  plan_interval?: string | null;
  payment_provider?: string | null;
  current_period_end?: string | null;
  referred_by_code?: string | null;
  stripe_customer_id?: string | null;
  created_at: string;
};

export type SubscriptionRow = {
  id: string;
  user_id: string | null;
  email: string;
  provider: "stripe" | "apple" | "google" | "manual";
  plan_id: string | null;
  status: string;
  amount_usd: number | null;
  current_period_end: string | null;
  stripe_customer_id: string | null;
  provider_subscription_id: string | null;
  grant_note: string | null;
  updated_at: string;
};

export type AffiliateRow = {
  id: string;
  name: string;
  email: string | null;
  code: string;
  status: "active" | "paused";
  commission_percent: number;
  paypal_email: string | null;
  payout_method: "paypal" | "bank" | "other";
  stripe_coupon_id: string | null;
  note: string | null;
  created_at: string;
};

export type AffiliateBalance = {
  agent_id: string;
  name: string;
  code: string;
  commission_percent: number;
  paypal_email: string | null;
  earned_cents: number;
  paid_cents: number;
  due_cents: number;
};

export type ReferralRow = {
  id: string;
  agent_id: string | null;
  referrer_id: string | null;
  referred_id: string;
  code: string;
  reward_status: "pending" | "granted" | "none";
  commission_cents: number;
  commission_status: "pending" | "approved" | "paid" | "refunded";
  subscription_id: string | null;
  paid_at: string | null;
  created_at: string;
};

export type ModalRow = {
  id: string;
  audience: "web" | "app";
  plan_audience: "all" | "free" | "pro";
  name: string | null;
  target_hemisphere: "ALL" | "N" | "S";
  show_frequency: "once" | "daily" | "every_launch";
  title: string;
  body: string;
  image_url: string | null;
  action_route: string | null;
  cta_label: string | null;
  cta_url: string | null;
  active: boolean;
  starts_at: string | null;
  ends_at: string | null;
  created_at: string;
};

export type AiLogRow = {
  id: string;
  user_id: string;
  plant_slug: string | null;
  image_key: string | null;
  diagnosed_disease: string | null;
  confidence_score: number | null;
  omri_solution: unknown;
  tokens_used: number | null;
  cost_usd: number | null;
  user_feedback: "helpful" | "inaccurate" | null;
  created_at: string;
};

export type MessageLogRow = {
  id: string;
  channel: "push" | "email";
  audience: string;
  hemisphere: "ALL" | "N" | "S";
  title: string;
  body: string;
  recipient_count: number | null;
  status: string;
  created_at: string;
  kind?: string | null;
  provider?: string | null;
  recipient_email?: string | null;
  user_id?: string | null;
  scheduled_at?: string | null;
  detail?: string | null;
};

export type SubscriptionProfile = {
  id: string;
  email: string | null;
  display_name: string | null;
  subscription_status: string;
  plan_interval: string | null;
  payment_provider: string | null;
  current_period_end: string | null;
  stripe_customer_id: string | null;
  referred_by_code: string | null;
  winback_email_sent_at?: string | null;
  created_at: string;
};

export const MONTHLY_USD = 9.99;
export const ANNUAL_USD = 49.99;

export function annualizedUsd(interval: string | null) {
  if (interval === "monthly") return MONTHLY_USD * 12;
  if (interval === "annual") return ANNUAL_USD;
  return 0;
}

export function money(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}

export function usd(amount: number | null) {
  return amount == null ? "—" : `$${amount.toFixed(2)}`;
}

export function day(value: string | null) {
  return value ? value.slice(0, 10) : "—";
}

export const PRO_YEAR_CENTS = 3599;

// Current admin's access token, used to authorize privileged Cloudflare
// Functions (push, email) that hold server-only secrets.
export async function adminAccessToken(): Promise<string | null> {
  const { data } = await browserSupabase().auth.getSession();
  return data.session?.access_token ?? null;
}
