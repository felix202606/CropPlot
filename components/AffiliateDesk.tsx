"use client";

import { Button } from "@/components/ui/button";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { day, money } from "@/lib/admin";
import { affiliateLink } from "@/lib/growth";
import { browserSupabase } from "@/lib/supabase-browser";
import type { Session } from "@supabase/supabase-js";
import { useCallback, useEffect, useState } from "react";

type Referral = {
  email: string | null;
  name: string | null;
  plan: string | null;
  joined_at: string;
};

type Commission = {
  amount_cents: number;
  gross_cents: number | null;
  rate_percent: number | null;
  status: string;
  provider: string | null;
  at: string | null;
  note: string | null;
};

type Withdrawal = {
  id: string;
  amount_cents: number;
  status: "requested" | "paid" | "rejected";
  created_at: string;
  paid_at: string | null;
};

type AffiliateHome = {
  name: string;
  code: string;
  status: string;
  commission_percent: number;
  earned_cents: number;
  paid_cents: number;
  due_cents: number;
  referrals: Referral[];
  commissions: Commission[];
  withdrawals: Withdrawal[];
};

export function AffiliateDesk() {
  const [session, setSession] = useState<Session | null>(null);
  const [home, setHome] = useState<AffiliateHome | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const auth = browserSupabase().auth;
    auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  const load = useCallback(async () => {
    if (!session) {
      setHome(null);
      return;
    }
    const { data, error: rpcError } = await browserSupabase().rpc("affiliate_home");
    if (rpcError) {
      setHome(null);
      return;
    }
    setError(null);
    const next = (data ?? null) as AffiliateHome | null;
    setHome(next);
  }, [session]);

  useEffect(() => {
    void load();
  }, [load]);

  if (!session || !home) return null;

  const link = affiliateLink(home.code);

  async function copyLink() {
    await navigator.clipboard.writeText(link);
    setCopied(true);
  }

  async function withdraw() {
    setBusy(true);
    setError(null);
    setNotice(null);
    const { data, error: rpcError } = await browserSupabase().rpc("request_affiliate_withdrawal");
    setBusy(false);
    if (rpcError) return setError(rpcError.message);
    setHome(data as AffiliateHome);
    setNotice("Withdrawal requested. It shows in the CRM until it is paid.");
  }

  return (
    <div className="mx-auto mt-10 max-w-3xl">
      <div className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-soil-100">
        <p className="text-sm text-soil-900/70">Affiliate desk</p>
        <h2 className="mt-1 font-display text-3xl font-semibold text-leaf-900">{home.name}</h2>
        <p className="mt-2 text-sm text-soil-900/70">
          Commission {home.commission_percent}%. Web annual checkout from your link is 10% off. The app stays full price.
          {home.status === "paused" ? " This code is paused." : ""}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <code className="rounded-xl bg-soil-50 px-3 py-2 text-sm">{link}</code>
          <Button type="button" variant="secondary" size="sm" onClick={() => void copyLink()}>
            {copied ? "Copied" : "Copy link"}
          </Button>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-3 text-sm">
          <Stat label="Earned" value={money(home.earned_cents)} />
          <Stat label="Paid" value={money(home.paid_cents)} />
          <Stat label="Due" value={money(home.due_cents)} />
        </div>

        <div className="mt-6">
          <Button
            type="button"
            disabled={busy || home.due_cents <= 0 || home.withdrawals.some((row) => row.status === "requested") || home.status === "paused"}
            onClick={() => void withdraw()}
          >
            {busy ? "Requesting…" : `Withdraw ${money(Math.max(home.due_cents, 0))}`}
          </Button>
        </div>
        {notice ? <p className="mt-3 text-sm text-leaf-700">{notice}</p> : null}
        {error ? <p className="mt-3 text-sm text-red-700">{error}</p> : null}
      </div>

      <h3 className="mt-8 mb-3 font-display text-2xl font-semibold text-leaf-900">Withdrawals</h3>
      <Table>
        <THead>
          <TR>
            <TH>Requested</TH>
            <TH>Amount</TH>
            <TH>Status</TH>
            <TH>Paid</TH>
          </TR>
        </THead>
        <TBody>
          {home.withdrawals.map((row) => (
            <TR key={row.id}>
              <TD>{day(row.created_at)}</TD>
              <TD>{money(row.amount_cents)}</TD>
              <TD className="capitalize">{row.status}</TD>
              <TD>{row.paid_at ? day(row.paid_at) : "—"}</TD>
            </TR>
          ))}
          {home.withdrawals.length === 0 ? (
            <TR>
              <TD colSpan={4} className="py-8 text-center text-soil-900/50">
                No withdrawals yet.
              </TD>
            </TR>
          ) : null}
        </TBody>
      </Table>

      <h3 className="mt-8 mb-3 font-display text-2xl font-semibold text-leaf-900">People you referred</h3>
      <Table>
        <THead>
          <TR>
            <TH>Person</TH>
            <TH>Plan</TH>
            <TH>Joined</TH>
          </TR>
        </THead>
        <TBody>
          {home.referrals.map((person) => (
            <TR key={`${person.email ?? person.name}-${person.joined_at}`}>
              <TD className="whitespace-normal">
                <div className="font-medium">{person.name || person.email || "—"}</div>
                {person.name && person.email ? <div className="text-xs text-soil-900/50">{person.email}</div> : null}
              </TD>
              <TD className="capitalize">{person.plan ?? "free"}</TD>
              <TD>{day(person.joined_at)}</TD>
            </TR>
          ))}
          {home.referrals.length === 0 ? (
            <TR>
              <TD colSpan={3} className="py-8 text-center text-soil-900/50">
                No signups from this link yet.
              </TD>
            </TR>
          ) : null}
        </TBody>
      </Table>

      <h3 className="mt-8 mb-3 font-display text-2xl font-semibold text-leaf-900">Commissions</h3>
      <Table>
        <THead>
          <TR>
            <TH>When</TH>
            <TH>Sale</TH>
            <TH>Rate</TH>
            <TH>Commission</TH>
            <TH>Status</TH>
          </TR>
        </THead>
        <TBody>
          {home.commissions.map((row, index) => (
            <TR key={`${row.at}-${index}`}>
              <TD>{day(row.at)}</TD>
              <TD>{row.gross_cents == null ? "—" : money(row.gross_cents)}</TD>
              <TD>{row.rate_percent == null ? "—" : `${row.rate_percent}%`}</TD>
              <TD>{money(row.amount_cents)}</TD>
              <TD className="capitalize">{row.status}</TD>
            </TR>
          ))}
          {home.commissions.length === 0 ? (
            <TR>
              <TD colSpan={5} className="py-8 text-center text-soil-900/50">
                No commissions yet.
              </TD>
            </TR>
          ) : null}
        </TBody>
      </Table>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-soil-50 px-4 py-3">
      <div className="text-xs uppercase tracking-wide text-soil-900/50">{label}</div>
      <div className="mt-1 text-lg font-semibold">{value}</div>
    </div>
  );
}
