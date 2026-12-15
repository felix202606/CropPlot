"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { adminAccessToken, day, type MessageLogRow } from "@/lib/admin";
import { hasProAccess } from "@/lib/subscription";
import { browserSupabase } from "@/lib/supabase-browser";
import { Fragment, useCallback, useEffect, useMemo, useState, type FormEvent } from "react";

const AUDIENCES = ["all", "free", "pro"] as const;
const HEMISPHERES = ["ALL", "N", "S"] as const;
const LOG_FILTERS = ["all", "push", "email", "lifecycle"] as const;

const LOG_COLUMNS = [
  "id,channel,audience,hemisphere,title,body,recipient_count,status,created_at,kind,provider,recipient_email,scheduled_at,detail",
  "id,channel,audience,hemisphere,title,body,recipient_count,status,created_at",
];

function statusTone(status: string): "green" | "amber" | "red" | "gray" | "blue" {
  if (status === "sent" || status === "scheduled") return status === "scheduled" ? "blue" : "green";
  if (status === "failed") return "red";
  if (status === "skipped" || status === "queued") return "amber";
  return "gray";
}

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
  const [logError, setLogError] = useState<string | null>(null);
  const [filter, setFilter] = useState<(typeof LOG_FILTERS)[number]>("all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [reach, setReach] = useState<{ push: number; email: number } | null>(null);

  const loadLogs = useCallback(async () => {
    let lastError: string | null = null;
    for (const columns of LOG_COLUMNS) {
      const result = await browserSupabase()
        .from("message_logs")
        .select(columns)
        .order("created_at", { ascending: false })
        .limit(100);
      if (!result.error) {
        setLogs((result.data ?? []) as unknown as MessageLogRow[]);
        setLogError(null);
        return;
      }
      lastError = result.error.message;
      if (!/does not exist/i.test(result.error.message)) break;
    }
    setLogs([]);
    setLogError(lastError);
  }, []);

  useEffect(() => {
    void loadLogs();
  }, [loadLogs]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const { data } = await browserSupabase()
        .from("profiles")
        .select("email,fcm_token,hemisphere,subscription_status,current_period_end")
        .limit(5000);
      if (cancelled) return;
      const matched = (data ?? []).filter((row) => {
        if (hemisphere !== "ALL" && row.hemisphere !== hemisphere) return false;
        const pro = hasProAccess(row.subscription_status as string | null, row.current_period_end as string | null);
        if (audience === "pro") return pro;
        if (audience === "free") return !pro;
        return true;
      });
      setReach({
        push: matched.filter((row) => row.fcm_token).length,
        email: matched.filter((row) => row.email).length,
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [audience, hemisphere]);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return logs.filter((log) => {
      if (filter === "push" && log.channel !== "push") return false;
      if (filter === "email" && (log.channel !== "email" || (log.kind && log.kind !== "broadcast"))) return false;
      if (filter === "lifecycle" && (!log.kind || log.kind === "broadcast")) return false;
      if (!term) return true;
      return [log.title, log.recipient_email, log.body, log.detail, log.kind, log.provider]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term));
    });
  }, [logs, filter, query]);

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
      const payload = (await res.json().catch(() => ({}))) as {
        error?: string;
        recipients?: number;
        sent?: number;
        failed?: number;
        status?: string;
      };
      if (!res.ok) throw new Error(payload.error || `Request failed (${res.status})`);
      const place = hemisphere === "ALL" ? "" : hemisphere === "N" ? " in the north" : " in the south";
      const delivery =
        channel === "push" && payload.sent != null ? ` · delivered ${payload.sent}, failed ${payload.failed ?? 0}` : "";
      setNotice(`${payload.status ?? "queued"} ${channel} to ${payload.recipients ?? "?"} ${audience} users${place}${delivery}.`);
      setTitle("");
      setBody("");
      await loadLogs();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Send failed");
    } finally {
      setBusy(false);
    }
  }

  const reachCount = channel === "push" ? reach?.push : reach?.email;

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-leaf-900">Messages</h1>
      <p className="mt-2 mb-6 max-w-3xl text-sm text-soil-900/70">
        App push goes out through Firebase. Broadcast email goes out through Brevo. Welcome, win-back, and failed-payment
        mail goes out through Resend and lands in the log below as soon as a subscription webhook sends it.
      </p>

      {notice ? <p className="mb-4 text-sm text-leaf-700">{notice}</p> : null}
      {error ? <p className="mb-4 text-sm text-red-600">{error}</p> : null}

      <form onSubmit={send} className="mb-8 space-y-4 rounded-2xl border border-soil-100 bg-white p-5">
        <div className="flex gap-2">
          {(["push", "email"] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setChannel(value)}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold ${
                channel === value ? "bg-leaf-600 text-white" : "bg-soil-50 text-soil-900/80 ring-1 ring-soil-100"
              }`}
            >
              {value === "push" ? "App push" : "Broadcast email"}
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

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={busy}>
            {busy ? "Sending…" : channel === "push" ? "Send push" : "Send email"}
          </Button>
          <p className="text-sm text-soil-900/60">
            {reachCount == null
              ? "Counting recipients…"
              : `${reachCount.toLocaleString()} ${channel === "push" ? "devices with a push token" : "email addresses"} match this audience.`}
          </p>
        </div>
      </form>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-soil-900/60">Send log</h2>
        <div className="flex flex-wrap gap-2">
          {LOG_FILTERS.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                filter === value ? "bg-leaf-600 text-white" : "bg-white text-soil-900/80 ring-1 ring-soil-100"
              }`}
            >
              {value === "lifecycle" ? "Lifecycle mail" : value}
            </button>
          ))}
        </div>
      </div>
      <Input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search subject, recipient, or status"
        className="mb-4 max-w-sm"
      />
      {logError ? <p className="mb-4 text-sm text-red-600">{logError}</p> : null}

      <Table>
        <THead>
          <TR>
            <TH>When</TH>
            <TH>Channel</TH>
            <TH>Kind</TH>
            <TH>To</TH>
            <TH>Title</TH>
            <TH>Count</TH>
            <TH>Status</TH>
          </TR>
        </THead>
        <TBody>
          {visible.map((log) => {
            const open = openId === log.id;
            return (
              <Fragment key={log.id}>
                <TR className="cursor-pointer" onClick={() => setOpenId(open ? null : log.id)}>
                  <TD>{day(log.created_at)}</TD>
                  <TD>
                    <Badge tone={log.channel === "push" ? "blue" : "green"}>{log.provider ?? log.channel}</Badge>
                  </TD>
                  <TD className="capitalize">{log.kind ?? "broadcast"}</TD>
                  <TD>
                    {log.recipient_email ?? (
                      <span className="capitalize">
                        {log.audience}
                        {log.hemisphere && log.hemisphere !== "ALL" ? ` · ${log.hemisphere}` : ""}
                      </span>
                    )}
                  </TD>
                  <TD className="max-w-xs truncate font-medium text-soil-900">{log.title}</TD>
                  <TD>{log.recipient_count ?? "—"}</TD>
                  <TD>
                    <Badge tone={statusTone(log.status)}>{log.status}</Badge>
                  </TD>
                </TR>
                {open ? (
                  <TR>
                    <TD colSpan={7} className="whitespace-normal bg-soil-50/70 text-sm text-soil-900/80">
                      {log.scheduled_at ? <p>Scheduled {log.scheduled_at.replace("T", " ").slice(0, 16)} UTC</p> : null}
                      {log.detail ? <p>{log.detail}</p> : null}
                      {log.body ? <p className="mt-1 whitespace-pre-wrap">{log.body}</p> : null}
                    </TD>
                  </TR>
                ) : null}
              </Fragment>
            );
          })}
          {visible.length === 0 ? (
            <TR>
              <TD colSpan={7} className="py-8 text-center text-soil-900/50">
                No messages in this view.
              </TD>
            </TR>
          ) : null}
        </TBody>
      </Table>
    </div>
  );
}
