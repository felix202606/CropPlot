"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardTitle, CardValue } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { annualizedUsd, day, usd, type SubscriptionProfile } from "@/lib/admin";
import { hasProAccess } from "@/lib/subscription";
import { browserSupabase } from "@/lib/supabase-browser";
import { useEffect, useState } from "react";

const PAGE_SIZE = 25;
const STATUSES = ["all", "active", "trialing", "canceled", "expired"] as const;
const PROVIDERS = ["all", "stripe", "apple", "google"] as const;
const INTERVALS = ["all", "monthly", "annual"] as const;

const COLUMNS = [
  "id,email,display_name,subscription_status,plan_interval,payment_provider,current_period_end,stripe_customer_id,referred_by_code,winback_email_sent_at,created_at",
  "id,email,display_name,subscription_status,plan_interval,payment_provider,current_period_end,stripe_customer_id,referred_by_code,created_at",
];

function statusTone(status: string): "green" | "amber" | "gray" | "red" {
  if (status === "active") return "green";
  if (status === "trialing" || status === "canceled") return "amber";
  if (status === "expired") return "red";
  return "gray";
}

function providerTone(provider: string): "blue" | "gray" | "green" | "amber" {
  if (provider === "apple") return "gray";
  if (provider === "google") return "green";
  if (provider === "stripe") return "blue";
  return "amber";
}

export default function SubscriptionsPage() {
  const [rows, setRows] = useState<SubscriptionProfile[]>([]);
  const [status, setStatus] = useState<(typeof STATUSES)[number]>("all");
  const [provider, setProvider] = useState<(typeof PROVIDERS)[number]>("all");
  const [interval, setInterval] = useState<(typeof INTERVALS)[number]>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<{ active: number; trialing: number; canceled: number; arr: number } | null>(
    null,
  );

  useEffect(() => {
    setPage(0);
  }, [status, provider, interval, search]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const { data } = await browserSupabase()
        .from("profiles")
        .select("subscription_status,plan_interval")
        .in("subscription_status", ["active", "trialing", "canceled"]);
      if (cancelled || !data) return;
      const active = data.filter((row) => row.subscription_status === "active");
      const trialing = data.filter((row) => row.subscription_status === "trialing");
      const paying = [...active, ...trialing];
      setSummary({
        active: active.length,
        trialing: trialing.length,
        canceled: data.filter((row) => row.subscription_status === "canceled").length,
        arr: paying.reduce((sum, row) => sum + annualizedUsd(row.plan_interval as string | null), 0),
      });
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      setLoading(true);
      const client = browserSupabase();
      const term = search.trim().replace(/[,()]/g, "");
      let lastError: string | null = null;
      for (const columns of COLUMNS) {
        let query = client
          .from("profiles")
          .select(columns, { count: "exact" })
          .neq("subscription_status", "free")
          .order("current_period_end", { ascending: false })
          .range(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE - 1);
        if (status !== "all") query = query.eq("subscription_status", status);
        if (provider !== "all") query = query.eq("payment_provider", provider);
        if (interval !== "all") query = query.eq("plan_interval", interval);
        if (term) query = query.or(`email.ilike.%${term}%,display_name.ilike.%${term}%`);
        const result = await query;
        if (!result.error) {
          if (cancelled) return;
          setRows((result.data ?? []) as unknown as SubscriptionProfile[]);
          setTotal(result.count ?? 0);
          setError(null);
          setLoading(false);
          return;
        }
        lastError = result.error.message;
        if (!/does not exist/i.test(result.error.message)) break;
      }
      if (!cancelled) {
        setRows([]);
        setTotal(0);
        setError(lastError);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [page, status, provider, interval, search]);

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-leaf-900">Subscriptions</h1>
      <p className="mt-2 mb-6 max-w-3xl text-sm text-soil-900/70">
        Live status from each member profile. Stripe, the App Store, and Google Play all write this row. ARR uses $9.99
        monthly and $49.99 annual for active and trialing plans.
      </p>

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card>
          <CardTitle>Active</CardTitle>
          <CardValue>{summary ? summary.active.toLocaleString() : "—"}</CardValue>
        </Card>
        <Card>
          <CardTitle>Trialing</CardTitle>
          <CardValue>{summary ? summary.trialing.toLocaleString() : "—"}</CardValue>
        </Card>
        <Card>
          <CardTitle>Canceled</CardTitle>
          <CardValue>{summary ? summary.canceled.toLocaleString() : "—"}</CardValue>
        </Card>
        <Card>
          <CardTitle>ARR</CardTitle>
          <CardValue>{summary ? usd(summary.arr) : "—"}</CardValue>
        </Card>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {STATUSES.map((value) => (
          <FilterChip key={value} active={status === value} onClick={() => setStatus(value)} label={value} />
        ))}
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {PROVIDERS.map((value) => (
          <FilterChip key={value} active={provider === value} onClick={() => setProvider(value)} label={value} />
        ))}
        <span className="mx-1 text-soil-900/30">|</span>
        {INTERVALS.map((value) => (
          <FilterChip key={value} active={interval === value} onClick={() => setInterval(value)} label={value} />
        ))}
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search email or name"
          className="ml-auto w-56"
        />
      </div>

      {error ? <p className="mb-4 text-sm text-red-600">{error}</p> : null}
      <p className="mb-4 text-sm text-soil-900/60">{loading ? "Loading…" : `${total.toLocaleString()} records`}</p>

      <Table>
        <THead>
          <TR>
            <TH>Member</TH>
            <TH>Status</TH>
            <TH>Channel</TH>
            <TH>Plan</TH>
            <TH>Access until</TH>
            <TH>Win-back</TH>
            <TH>Referred by</TH>
          </TR>
        </THead>
        <TBody>
          {rows.map((row) => {
            const access = hasProAccess(row.subscription_status, row.current_period_end);
            return (
              <TR key={row.id}>
                <TD className="whitespace-normal font-medium text-soil-900">
                  {row.email ?? "—"}
                  {row.display_name ? <span className="mt-0.5 block text-xs text-soil-900/50">{row.display_name}</span> : null}
                </TD>
                <TD>
                  <Badge tone={statusTone(row.subscription_status)}>{row.subscription_status}</Badge>
                  {row.subscription_status === "canceled" && access ? (
                    <span className="mt-0.5 block text-xs text-leaf-700">Pro until period end</span>
                  ) : null}
                </TD>
                <TD>
                  {row.payment_provider ? (
                    <Badge tone={providerTone(row.payment_provider)}>{row.payment_provider}</Badge>
                  ) : (
                    "—"
                  )}
                </TD>
                <TD className="capitalize">{row.plan_interval ?? "—"}</TD>
                <TD>{day(row.current_period_end)}</TD>
                <TD>{row.winback_email_sent_at ? day(row.winback_email_sent_at) : "—"}</TD>
                <TD>{row.referred_by_code ?? "—"}</TD>
              </TR>
            );
          })}
          {!loading && rows.length === 0 ? (
            <TR>
              <TD colSpan={7} className="py-8 text-center text-soil-900/50">
                No subscription records match.
              </TD>
            </TR>
          ) : null}
        </TBody>
      </Table>

      <div className="mt-4 flex items-center justify-between text-sm text-soil-900/70">
        <span>
          Page {page + 1} of {pages}
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            className="rounded-full px-3 py-1 ring-1 ring-soil-100 disabled:opacity-40"
            disabled={page === 0}
            onClick={() => setPage((value) => Math.max(0, value - 1))}
          >
            Previous
          </button>
          <button
            type="button"
            className="rounded-full px-3 py-1 ring-1 ring-soil-100 disabled:opacity-40"
            disabled={page + 1 >= pages}
            onClick={() => setPage((value) => value + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

function FilterChip({ active, label, onClick }: { active: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
        active ? "bg-leaf-600 text-white" : "bg-white text-soil-900/80 ring-1 ring-soil-100"
      }`}
    >
      {label}
    </button>
  );
}
