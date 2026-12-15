import type { Env } from "../../lib/env";
import { adminFromToken, fetchRecipients, logMessage } from "../../lib/crm";
import { sendFcmBroadcast } from "../../lib/fcm";

type Body = {
  audience?: "all" | "free" | "pro";
  hemisphere?: "ALL" | "N" | "S";
  title?: string;
  body?: string;
};

// Admin-only push broadcast. Secrets (Firebase service account) live only in
// this Function, never in the browser. The caller must present an admin
// Supabase access token.
export async function onRequestPost(context: { request: Request; env: Env }) {
  const { env, request } = context;

  const token = request.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return Response.json({ error: "Sign in required" }, { status: 401 });
  const adminId = await adminFromToken(env, token);
  if (!adminId) return Response.json({ error: "Admin only" }, { status: 403 });

  const { audience = "all", hemisphere = "ALL", title = "", body = "" } = (await request
    .json()
    .catch(() => ({}))) as Body;
  if (!title.trim()) return Response.json({ error: "Title is required" }, { status: 400 });

  const recipients = await fetchRecipients(env, audience, hemisphere);
  const tokens = recipients.map((r) => r.fcm_token).filter(Boolean) as string[];

  const configured = Boolean(env.FCM_PROJECT_ID && env.FCM_CLIENT_EMAIL && env.FCM_PRIVATE_KEY);
  let status = "queued";
  let sent = 0;
  let failed = 0;
  if (configured && tokens.length) {
    const result = await sendFcmBroadcast(env, tokens, title.trim(), body.trim());
    sent = result.sent;
    failed = result.failed;
    status = sent > 0 ? "sent" : "failed";
  } else if (configured) {
    status = "sent";
  }

  await logMessage(env, {
    channel: "push",
    audience,
    hemisphere,
    title,
    body,
    recipient_count: tokens.length,
    status,
    kind: "broadcast",
    provider: "fcm",
    detail: configured ? `Delivered ${sent}, failed ${failed}` : "Firebase is not configured",
  });

  return Response.json({ recipients: tokens.length, sent, failed, status });
}
