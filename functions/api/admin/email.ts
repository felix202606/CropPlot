import type { Env } from "../../lib/env";
import { adminFromToken, fetchRecipients, logMessage } from "../../lib/crm";

type Body = {
  audience?: "all" | "free" | "pro";
  hemisphere?: "ALL" | "N" | "S";
  title?: string;
  body?: string;
};

async function sendBrevoBatch(
  env: Env,
  recipients: string[],
  subject: string,
  html: string,
): Promise<boolean> {
  if (!env.BREVO_API_KEY || !env.BREVO_SENDER_EMAIL) return false;
  // Brevo transactional accepts up to 99 recipients per call.
  for (let i = 0; i < recipients.length; i += 99) {
    const batch = recipients.slice(i, i + 99).map((email) => ({ email }));
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": env.BREVO_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({
        sender: { email: env.BREVO_SENDER_EMAIL, name: env.BREVO_SENDER_NAME ?? "CropPlot" },
        to: batch,
        subject,
        htmlContent: html,
      }),
    });
    if (!res.ok) throw new Error(`Brevo send failed: ${await res.text()}`);
  }
  return true;
}

// Admin-only email broadcast through Brevo. The API key stays in this Function.
export async function onRequestPost(context: { request: Request; env: Env }) {
  const { env, request } = context;

  const token = request.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return Response.json({ error: "Sign in required" }, { status: 401 });
  const adminId = await adminFromToken(env, token);
  if (!adminId) return Response.json({ error: "Admin only" }, { status: 403 });

  const { audience = "all", hemisphere = "ALL", title = "", body = "" } = (await request
    .json()
    .catch(() => ({}))) as Body;
  if (!title.trim()) return Response.json({ error: "Subject is required" }, { status: 400 });

  const recipients = await fetchRecipients(env, audience, hemisphere);
  const emails = recipients.map((r) => r.email);
  const html = `<div style="font-family:system-ui,sans-serif;line-height:1.6">${body
    .split("\n")
    .map((line) => `<p>${escapeHtml(line)}</p>`)
    .join("")}</div>`;

  let status = "queued";
  try {
    const sent = await sendBrevoBatch(env, emails, title, html);
    status = sent ? "sent" : "queued";
  } catch (error) {
    await logMessage(env, {
      channel: "email",
      audience,
      hemisphere,
      title,
      body,
      recipient_count: emails.length,
      status: "failed",
      kind: "broadcast",
      provider: "brevo",
      detail: error instanceof Error ? error.message : "Send failed",
    });
    return Response.json(
      { error: error instanceof Error ? error.message : "Send failed" },
      { status: 502 },
    );
  }

  await logMessage(env, {
    channel: "email",
    audience,
    hemisphere,
    title,
    body,
    recipient_count: emails.length,
    status,
    kind: "broadcast",
    provider: "brevo",
    detail: status === "queued" ? "Brevo is not configured" : null,
  });

  return Response.json({ recipients: emails.length, status });
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
