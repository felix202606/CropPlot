"use client";

import { Badge } from "@/components/ui/badge";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { day, usd, type SubscriptionRow } from "@/lib/admin";
import { browserSupabase } from "@/lib/supabase-browser";
import { useEffect, useMemo, useState } from "react";

const PROVIDERS = ["all", "stripe", "apple", "google", "manual"] as const;

function statusTone(status: string): "green" | "amber" | "gray" | "red" {
  if (status === "active") return "green";
  if (status === "trialing") return "amber";
  if (status === "past_due") return "red";
  return "gray";
}

function providerTone(provider: string): "blue" | "gray" | "green" | "amber" {
  if (provider === "apple") return "gray";
  if (provider === "google") return "green";
  if (provider === "stripe") return "blue";
  return "amber";
}

export default function SubscriptionsPage() {
  const [rows, setRows] = useState<SubscriptionRow[]>([]);
  const [provider, setProvider] = useState<(typeof PROVIDERS)[number]>("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const { data } = await browserSupabase()
        .from("subscriptions")
        .select(
          "id,user_id,email,provider,plan_id,status,amount_usd,current_period_end,stripe_customer_id,provider_subscription_id,grant_note,updated_at",
        )
        .order("updated_at", { ascending: false });
      if (!cancelled) {
        setRows((data ?? []) as SubscriptionRow[]);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(
    () => (provider === "all" ? rows : rows.filter((r) => r.provider === provider)),
    [rows, provider],
  );

  const activeCount = filtered.filter((r) => r.status === "active" || r.status === "trialing").length;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-semibold text-leaf-900">Subscriptions</h1>
        <div className="flex gap-2">
          {PROVIDERS.map((value) => (
            <button
              key={value}
              onClick={() => setProvider(value)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                provider === value ? "bg-leaf-600 text-white" : "bg-white text-soil-900/80 ring-1 ring-soil-100"
              }`}
            >
              {value}
            </button>
          ))}
        </div>
      </div>

      <p className="mb-4 text-sm text-soil-900/60">
        {filtered.length.toLocaleString()} rows · {activeCount.toLocaleString()} active or trialing
      </p>

      <Table>
        <THead>
          <TR>
            <TH>Email</TH>
            <TH>Channel</TH>
            <TH>Plan</TH>
            <TH>Status</TH>
            <TH>Amount</TH>
            <TH>Renews</TH>
            <TH>Updated</TH>
          </TR>
        </THead>
        <TBody>
          {filtered.map((sub) => (
            <TR key={sub.id}>
              <TD className="font-medium text-soil-900">{sub.email}</TD>
              <TD>
                <Badge tone={providerTone(sub.provider)}>{sub.provider}</Badge>
              </TD>
              <TD>{sub.plan_id ?? "—"}</TD>
              <TD>
                <Badge tone={statusTone(sub.status)}>{sub.status}</Badge>
              </TD>
              <TD>{usd(sub.amount_usd)}</TD>
              <TD>{day(sub.current_period_end)}</TD>
              <TD>{day(sub.updated_at)}</TD>
            </TR>
          ))}
          {!loading && filtered.length === 0 ? (
            <TR>
              <TD colSpan={7} className="py-8 text-center text-soil-900/50">
                No subscriptions yet.
              </TD>
            </TR>
          ) : null}
        </TBody>
      </Table>
    </div>
  );
}
