"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { adminAccessToken, day, type MessageLogRow } from "@/lib/admin";
import { browserSupabase } from "@/lib/supabase-browser";
import { useCallback, useEffect, useState, type FormEvent } from "react";

const AUDIENCES = ["all", "free", "pro"] as const;
const HEMISPHERES = ["ALL", "N", "S"] as const;

export default function MessagingPage() {
  const [channel, setChannel] = useState<"push" | "email">("push");
  const [audience, setAudience] = useState<(typeof AUDIENCES)[number]>("all");
  const [hemisphere, setHemisphere] = useState<(typeof HEMISPHERES)[number]>("ALL");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [logs, setLogs] = useState<MessageLogRow[]>([]);

  const loadLogs = useCallback(async () => {
    const { data } = await browserSupabase()
      .from("message_logs")
      .select("id,channel,audience,hemisphere,title,body,recipient_count,status,created_at")
      .order("created_at", { ascending: false })
      .limit(50);
    setLogs((data ?? []) as MessageLogRow[]);
  }, []);

  useEffect(() => {
    void (async () => {
      await loadLogs();
    })();
  }, [loadLogs]);

  async function send(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setNotice(null);
    setError(null);

    const token = await adminAccessToken();
    if (!token) {
      setBusy(false);
      return setError("Session expired, sign in again.");
    }

    const endpoint = channel === "push" ? "/api/admin/push" : "/api/admin/email";
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ audience, hemisphere, title, body }),
      });
      const payload = (await res.json().catch(() => ({}))) as { error?: string; recipients?: number };
      if (!res.ok) throw new Error(payload.error || `Request failed (${res.status})`);
      setNotice(
        `Queued ${channel} to ${payload.recipients ?? "?"} ${audience} users${hemisphere === "ALL" ? "" : ` in the ${hemisphere === "N" ? "north" : "south"}.`}`,
      );
      setTitle("");
      setBody("");
      loadLogs();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Send failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <h1 className="mb-6 font-display text-3xl font-semibold text-leaf-900">Push & Email</h1>

      {notice ? <p className="mb-4 text-sm text-leaf-700">{notice}</p> : null}
      {error ? <p className="mb-4 text-sm text-red-600">{error}</p> : null}

      <form onSubmit={send} className="mb-8 space-y-4 rounded-2xl border border-soil-100 bg-white p-5">
        <div className="flex gap-2">
          {(["push", "email"] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setChannel(value)}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold capitalize ${
                channel === value ? "bg-leaf-600 text-white" : "bg-soil-50 text-soil-900/80 ring-1 ring-soil-100"
              }`}
            >
              {value === "push" ? "Push (FCM)" : "Email (Brevo)"}
            </button>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-[160px_160px_1fr]">
          <div>
            <Label>Audience</Label>
            <select
              value={audience}
              onChange={(e) => setAudience(e.target.value as (typeof AUDIENCES)[number])}
              className="h-10 w-full rounded-xl border border-soil-100 bg-white px-3 text-sm capitalize"
            >
              {AUDIENCES.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label>Hemisphere</Label>
            <select
              value={hemisphere}
              onChange={(e) => setHemisphere(e.target.value as (typeof HEMISPHERES)[number])}
              className="h-10 w-full rounded-xl border border-soil-100 bg-white px-3 text-sm"
            >
              {HEMISPHERES.map((value) => (
                <option key={value} value={value}>
                  {value === "ALL" ? "Both" : value === "N" ? "North" : "South"}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label>{channel === "email" ? "Subject" : "Title"}</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
        </div>

        <div>
          <Label>{channel === "email" ? "Email body" : "Message"}</Label>
          <Textarea rows={5} value={body} onChange={(e) => setBody(e.target.value)} required />
        </div>

        <Button type="submit" disabled={busy}>
          {busy ? "Sending…" : channel === "push" ? "Send push" : "Send email"}
        </Button>
        <p className="text-xs text-soil-900/50">
          Secrets (Firebase, Brevo) live in Cloudflare Functions. This form calls an admin-only endpoint that verifies your session before sending.
        </p>
      </form>

      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-soil-900/60">Send history</h2>
      <Table>
        <THead>
          <TR>
            <TH>When</TH>
            <TH>Channel</TH>
            <TH>Audience</TH>
            <TH>Title</TH>
            <TH>Recipients</TH>
            <TH>Status</TH>
          </TR>
        </THead>
        <TBody>
          {logs.map((log) => (
            <TR key={log.id}>
              <TD>{day(log.created_at)}</TD>
              <TD><Badge tone={log.channel === "push" ? "blue" : "green"}>{log.channel}</Badge></TD>
              <TD className="capitalize">
                {log.audience}
                {log.hemisphere && log.hemisphere !== "ALL" ? ` · ${log.hemisphere}` : ""}
              </TD>
              <TD className="font-medium text-soil-900">{log.title}</TD>
              <TD>{log.recipient_count ?? "—"}</TD>
              <TD><Badge tone={log.status === "sent" ? "green" : "amber"}>{log.status}</Badge></TD>
            </TR>
          ))}
          {logs.length === 0 ? (
            <TR>
              <TD colSpan={6} className="py-8 text-center text-soil-900/50">
                No messages sent yet.
              </TD>
            </TR>
          ) : null}
        </TBody>
      </Table>
    </div>
  );
}
