"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { money, type AffiliateBalance, type AffiliateRow } from "@/lib/admin";
import { site } from "@/lib/site";
import { browserSupabase } from "@/lib/supabase-browser";
import { useCallback, useEffect, useState, type FormEvent } from "react";

const webCoupon = "AGENT_10_OFF";

function slugFromName(name: string) {
  const base = name.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 10) || "aff";
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${base}${suffix}`.slice(0, 16);
}

export default function AffiliatesPage() {
  const [agents, setAgents] = useState<AffiliateRow[]>([]);
  const [balances, setBalances] = useState<Record<string, AffiliateBalance>>({});
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [commission, setCommission] = useState("30");
  const [paypal, setPaypal] = useState("");
  const [payoutMethod, setPayoutMethod] = useState<"paypal" | "bank" | "other">("paypal");

  const load = useCallback(async () => {
    const client = browserSupabase();
    const [{ data: rows, error: rowError }, { data: bals, error: balanceError }] = await Promise.all([
      client
        .from("agents")
        .select("id,name,email,code,status,commission_percent,paypal_email,payout_method,stripe_coupon_id,note,created_at")
        .order("created_at"),
      client.from("affiliate_balances").select("agent_id,name,code,commission_percent,paypal_email,earned_cents,paid_cents,due_cents"),
    ]);
    if (rowError) {
      setError(rowError.message);
      return;
    }
    setError(balanceError?.message ?? null);
    setAgents((rows ?? []) as AffiliateRow[]);
    const map: Record<string, AffiliateBalance> = {};
    for (const b of (bals ?? []) as AffiliateBalance[]) map[b.agent_id] = b;
    setBalances(map);
  }, []);

  useEffect(() => {
    void (async () => {
      await load();
    })();
  }, [load]);

  async function create(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const promo = (code.trim() || slugFromName(name)).toLowerCase();
    const { error } = await browserSupabase().from("agents").insert({
      name: name.trim(),
      email: email.trim() || null,
      code: promo,
      commission_percent: Number(commission),
      paypal_email: paypal.trim() || null,
      payout_method: payoutMethod,
      stripe_coupon_id: webCoupon,
      status: "active",
    });
    setBusy(false);
    if (error) return setError(error.message);
    setNotice(`Created affiliate ${name} with code ${promo}.`);
    setName("");
    setEmail("");
    setCode("");
    setPaypal("");
    setPayoutMethod("paypal");
    setCommission("30");
    load();
  }

  async function markPaid(agent: AffiliateRow) {
    const balance = balances[agent.id];
    if (!balance || balance.due_cents <= 0) return;
    setError(null);
    const client = browserSupabase();
    const { error } = await client.from("agent_payouts").insert({
      agent_id: agent.id,
      amount_cents: balance.due_cents,
      note: "Marked paid from admin",
    });
    if (!error) {
      await client
        .from("referrals")
        .update({ commission_status: "paid", paid_at: new Date().toISOString() })
        .eq("agent_id", agent.id)
        .eq("commission_status", "approved");
    }
    if (error) return setError(error.message);
    setNotice(`Recorded ${money(balance.due_cents)} payout to ${agent.name}.`);
    load();
  }

  return (
    <div>
      <h1 className="mb-6 font-display text-3xl font-semibold text-leaf-900">Affiliates</h1>

      {notice ? <p className="mb-4 text-sm text-leaf-700">{notice}</p> : null}
      {error ? <p className="mb-4 text-sm text-red-600">{error}</p> : null}

      <form onSubmit={create} className="mb-8 grid gap-3 rounded-2xl border border-soil-100 bg-white p-5 md:grid-cols-3">
        <div>
          <Label>Name</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div>
          <Label>Email</Label>
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <Label>Promo code (optional)</Label>
          <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="auto" />
        </div>
        <div>
          <Label>Commission %</Label>
          <Input type="number" min="0" max="100" value={commission} onChange={(e) => setCommission(e.target.value)} />
        </div>
        <div>
          <Label>Payout</Label>
          <select
            value={payoutMethod}
            onChange={(e) => setPayoutMethod(e.target.value as "paypal" | "bank" | "other")}
            className="h-10 w-full rounded-xl border border-soil-100 bg-white px-3 text-sm"
          >
            <option value="paypal">PayPal</option>
            <option value="bank">Bank</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div>
          <Label>Payout account</Label>
          <Input value={paypal} onChange={(e) => setPaypal(e.target.value)} placeholder="paypal@ or account" />
        </div>
        <div className="md:col-span-3 text-sm text-soil-900/70">
          Web annual checkout from this link uses {webCoupon} (9折). App purchases stay full price. The same code is
          stored for both.
        </div>
        <div className="md:col-span-3">
          <Button type="submit" disabled={busy}>
            {busy ? "Creating…" : "Create affiliate"}
          </Button>
        </div>
      </form>

      <Table>
        <THead>
          <TR>
            <TH>Affiliate</TH>
            <TH>Code</TH>
            <TH>Rate</TH>
            <TH>Earned</TH>
            <TH>Paid</TH>
            <TH>Due</TH>
            <TH>PayPal</TH>
            <TH></TH>
          </TR>
        </THead>
        <TBody>
          {agents.map((agent) => {
            const balance = balances[agent.id];
            const due = balance?.due_cents ?? 0;
            return (
              <TR key={agent.id}>
                <TD className="whitespace-normal font-medium text-soil-900">
                  {agent.name}
                  {agent.status === "paused" ? <Badge tone="gray" className="ml-2">paused</Badge> : null}
                  <span className="mt-0.5 block max-w-xs truncate text-xs text-soil-900/50">
                    Web {site.url}/?ref={agent.code}
                  </span>
                  <span className="block max-w-xs truncate text-xs text-soil-900/50">App cropplot://r/{agent.code}</span>
                </TD>
                <TD>
                  <Badge tone="green">{agent.code}</Badge>
                  {agent.stripe_coupon_id ? (
                    <span className="mt-0.5 block text-xs text-soil-900/50">{agent.stripe_coupon_id}</span>
                  ) : null}
                </TD>
                <TD>{agent.commission_percent}%</TD>
                <TD>{money(balance?.earned_cents ?? 0)}</TD>
                <TD>{money(balance?.paid_cents ?? 0)}</TD>
                <TD className={due > 0 ? "font-semibold text-leaf-700" : ""}>{money(due)}</TD>
                <TD className="text-xs">
                  {agent.paypal_email ?? "—"}
                  <span className="mt-0.5 block capitalize text-soil-900/40">{agent.payout_method}</span>
                </TD>
                <TD>
                  <Button size="sm" variant={due > 0 ? "primary" : "secondary"} disabled={due <= 0} onClick={() => markPaid(agent)}>
                    Mark as paid
                  </Button>
                </TD>
              </TR>
            );
          })}
          {agents.length === 0 ? (
            <TR>
              <TD colSpan={8} className="py-8 text-center text-soil-900/50">
                No affiliates yet.
              </TD>
            </TR>
          ) : null}
        </TBody>
      </Table>
    </div>
  );
}
