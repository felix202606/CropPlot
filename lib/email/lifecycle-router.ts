import { Resend } from "resend";
import type { SubscriptionStatus } from "../subscription";
import { billingEmail, welcomeEmail, winbackEmail } from "./templates";

const FROM = "CropPlot <receipts@cropplot.com>";
const REPLY_TO = "support@cropplot.com";
const DAY_MS = 24 * 60 * 60 * 1000;
const WINBACK_COOLDOWN_DAYS = 30;
const WINBACK_TTL_DAYS = 7;
const WINBACK_DELAY_MS = DAY_MS;

export type LifecycleProvider = "apple" | "google" | "stripe";
export type LifecycleInterval = "monthly" | "annual";

export type LifecycleMailEnv = {
  RESEND_API_KEY?: string;
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
};

export type LifecycleContext = {
  userId: string;
  email: string | null;
  oldStatus: SubscriptionStatus | null;
  newStatus: SubscriptionStatus;
  provider: LifecycleProvider | null;
  planInterval: LifecycleInterval | null;
  notice?: "billing_issue";
};

type WinbackRow = {
  email: string | null;
  winback_email_sent_at: string | null;
  winback_token: string | null;
  winback_token_expires_at: string | null;
};

function configured(env: LifecycleMailEnv): env is LifecycleMailEnv & {
  SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
} {
  return Boolean(env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY);
}

function restHeaders(env: LifecycleMailEnv & { SUPABASE_SERVICE_ROLE_KEY: string }, extra?: Record<string, string>) {
  return {
    apikey: env.SUPABASE_SERVICE_ROLE_KEY,
    Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
    "Content-Type": "application/json",
    ...extra,
  };
}

async function rest<T>(env: LifecycleMailEnv, path: string, init?: RequestInit): Promise<T> {
  if (!configured(env)) throw new Error("Supabase is not configured");
  const res = await fetch(`${env.SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: restHeaders(env, init?.headers as Record<string, string> | undefined),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`Supabase ${path.split("?")[0]} failed: ${text}`);
  return text ? (JSON.parse(text) as T) : ([] as T);
}

function winbackToken() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function youngerThan(iso: string | null, days: number, now = Date.now()) {
  if (!iso) return false;
  const then = new Date(iso).getTime();
  return Number.isFinite(then) && now - then < days * DAY_MS;
}

async function profileForMail(env: LifecycleMailEnv, userId: string) {
  const rows = await rest<WinbackRow[]>(
    env,
    `profiles?id=eq.${userId}&select=email,winback_email_sent_at,winback_token,winback_token_expires_at&limit=1`,
  );
  return rows[0] ?? null;
}

async function sendResend(
  env: LifecycleMailEnv,
  message: { to: string; subject: string; html: string; tag: string; scheduledAt?: string },
) {
  if (!env.RESEND_API_KEY) throw new Error("RESEND_API_KEY is not set");
  const resend = new Resend(env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: FROM,
    to: message.to,
    subject: message.subject,
    html: message.html,
    replyTo: REPLY_TO,
    tags: [{ name: "lifecycle", value: message.tag }],
    scheduledAt: message.scheduledAt,
  });
  if (error) throw new Error(error.message);
}

async function recordMail(
  env: LifecycleMailEnv,
  row: {
    userId: string;
    email: string;
    kind: "welcome" | "winback" | "billing";
    title: string;
    status: string;
    scheduledAt?: string;
    detail?: string;
  },
) {
  if (!configured(env)) return;
  const base = {
    channel: "email",
    audience: "one",
    hemisphere: "ALL",
    title: row.title,
    body: row.detail ?? "",
    recipient_count: 1,
    status: row.status,
  };
  try {
    await rest(env, "message_logs", {
      method: "POST",
      body: JSON.stringify({
        ...base,
        kind: row.kind,
        provider: "resend",
        recipient_email: row.email,
        user_id: row.userId,
        scheduled_at: row.scheduledAt ?? null,
        detail: row.detail ?? null,
      }),
    });
  } catch {
    try {
      await rest(env, "message_logs", { method: "POST", body: JSON.stringify(base) });
    } catch {
      // history is best-effort
    }
  }
}

async function sendWelcome(env: LifecycleMailEnv, to: string) {
  const message = welcomeEmail();
  await sendResend(env, { to, subject: message.subject, html: message.html, tag: "welcome" });
}

async function sendBilling(env: LifecycleMailEnv, to: string) {
  const message = billingEmail();
  await sendResend(env, { to, subject: message.subject, html: message.html, tag: "billing" });
}

async function sendWinback(env: LifecycleMailEnv, userId: string, to: string, row: WinbackRow) {
  const subject = winbackEmail("https://cropplot.com/pricing").subject;
  if (youngerThan(row.winback_email_sent_at, WINBACK_COOLDOWN_DAYS)) {
    await recordMail(env, {
      userId,
      email: to,
      kind: "winback",
      title: subject,
      status: "skipped",
      detail: "Within the 30-day cooldown",
    });
    return "skipped" as const;
  }
  if (!env.RESEND_API_KEY) {
    await recordMail(env, {
      userId,
      email: to,
      kind: "winback",
      title: subject,
      status: "failed",
      detail: "RESEND_API_KEY is not set",
    });
    throw new Error("RESEND_API_KEY is not set");
  }

  const token = winbackToken();
  const now = new Date();
  const expires = new Date(now.getTime() + WINBACK_TTL_DAYS * DAY_MS).toISOString();
  const sentAt = now.toISOString();
  const unchanged = row.winback_email_sent_at
    ? `winback_email_sent_at=eq.${encodeURIComponent(row.winback_email_sent_at)}`
    : "winback_email_sent_at=is.null";
  const claimFilter = `id=eq.${userId}&${unchanged}`;
  const claimed = await rest<WinbackRow[]>(env, `profiles?${claimFilter}`, {
    method: "PATCH",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({
      winback_token: token,
      winback_token_expires_at: expires,
      winback_email_sent_at: sentAt,
    }),
  });
  if (!claimed.length) return "skipped" as const;

  const message = winbackEmail(`https://cropplot.com/pricing/?winback=${token}`);
  const scheduledAt = new Date(now.getTime() + WINBACK_DELAY_MS).toISOString();
  try {
    await sendResend(env, {
      to,
      subject: message.subject,
      html: message.html,
      tag: "winback",
      scheduledAt,
    });
    await recordMail(env, {
      userId,
      email: to,
      kind: "winback",
      title: message.subject,
      status: "scheduled",
      scheduledAt,
      detail: "20% annual offer, link expires in 7 days",
    });
  } catch (error) {
    try {
      await rest(env, `profiles?id=eq.${userId}`, {
        method: "PATCH",
        body: JSON.stringify({
          winback_token: row.winback_token,
          winback_token_expires_at: row.winback_token_expires_at,
          winback_email_sent_at: row.winback_email_sent_at,
        }),
      });
    } catch (restoreError) {
      console.error(
        JSON.stringify({
          msg: "winback claim restore failed",
          user_id: userId,
          error: restoreError instanceof Error ? restoreError.message : "unknown",
        }),
      );
    }
    await recordMail(env, {
      userId,
      email: to,
      kind: "winback",
      title: message.subject,
      status: "failed",
      detail: error instanceof Error ? error.message : "send failed",
    });
    throw error;
  }
  return "winback" as const;
}

// Welcome when Pro turns on, a 20% website offer 24 hours after cancel, and a
// payment-failure note. Callers catch errors so a mail outage does not fail the webhook.
export async function routeLifecycleEmail(input: { env: LifecycleMailEnv } & LifecycleContext) {
  const { env, userId, oldStatus, newStatus, notice } = input;
  const row = await profileForMail(env, userId);
  const to = input.email || row?.email || null;
  if (!to) return "skipped" as const;

  const billing =
    notice === "billing_issue" && (oldStatus !== newStatus || (oldStatus === "active" && newStatus === "active"));
  if (billing) {
    const message = billingEmail();
    try {
      await sendBilling(env, to);
      await recordMail(env, {
        userId,
        email: to,
        kind: "billing",
        title: message.subject,
        status: "sent",
        detail: "Payment failed",
      });
      return "billing" as const;
    } catch (error) {
      await recordMail(env, {
        userId,
        email: to,
        kind: "billing",
        title: message.subject,
        status: "failed",
        detail: error instanceof Error ? error.message : "send failed",
      });
      throw error;
    }
  }
  if (oldStatus !== "active" && newStatus === "active") {
    const message = welcomeEmail();
    try {
      await sendWelcome(env, to);
      await recordMail(env, { userId, email: to, kind: "welcome", title: message.subject, status: "sent" });
      return "welcome" as const;
    } catch (error) {
      await recordMail(env, {
        userId,
        email: to,
        kind: "welcome",
        title: message.subject,
        status: "failed",
        detail: error instanceof Error ? error.message : "send failed",
      });
      throw error;
    }
  }
  if (newStatus === "canceled" && oldStatus !== "canceled") {
    return sendWinback(env, userId, to, row ?? {
      email: to,
      winback_email_sent_at: null,
      winback_token: null,
      winback_token_expires_at: null,
    });
  }
  return "skipped" as const;
}
