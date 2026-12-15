"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardTitle, CardValue } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { day, money, type AffiliateBalance, type AffiliateRow } from "@/lib/admin";
import { affiliateLink } from "@/lib/growth";
import { browserSupabase } from "@/lib/supabase-browser";
import { useCallback, useEffect, useState, type FormEvent } from "react";

const webCoupon = "AGENT_10_OFF";

type ReferralLedgerRow = {
  id: string;
  agent_id: string | null;
  referred_id: string;
  code: string;
  commission_cents: number;
  commission_status: "pending" | "approved" | "paid" | "refunded";
  created_at: string;
  paid_at: string | null;
  email?: string | null;
  subscription_status?: string | null;
};

type WithdrawalRow = {
  id: string;
  agent_id: string;
  amount_cents: number;
  status: "requested" | "paid" | "rejected";
  created_at: string;
  paid_at: string | null;
};

function cleanCode(value: string) {
  const clean = value.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 16);
  return clean.length >= 3 ? clean : null;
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
  const [withdrawals, setWithdrawals] = useState<WithdrawalRow[]>([]);
  const [referrals, setReferrals] = useState<ReferralLedgerRow[]>([]);
  const [agentFilter, setAgentFilter] = useState("all");
  const [editing, setEditing] = useState<AffiliateRow | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editCode, setEditCode] = useState("");
  const [editCommission, setEditCommission] = useState("30");
  const [editMethod, setEditMethod] = useState<"paypal" | "bank" | "other">("paypal");
  const [editAccount, setEditAccount] = useState("");
  const [editStatus, setEditStatus] = useState<"active" | "paused">("active");
  const [editNote, setEditNote] = useState("");

  const load = useCallback(async () => {
    const client = browserSupabase();
    const [{ data: rows, error: rowError }, { data: bals, error: balanceError }, { data: draws, error: drawError }, { data: refs, error: refError }] =
      await Promise.all([
      client
        .from("agents")
        .select("id,name,email,code,status,commission_percent,paypal_email,payout_method,stripe_coupon_id,note,created_at")
        .order("created_at"),
      client.from("affiliate_balances").select("agent_id,name,code,commission_percent,paypal_email,earned_cents,paid_cents,due_cents"),
      client.from("affiliate_withdrawals").select("id,agent_id,amount_cents,status,created_at,paid_at").order("created_at", { ascending: false }),
      client
        .from("referrals")
        .select("id,agent_id,referred_id,code,commission_cents,commission_status,created_at,paid_at")
        .not("agent_id", "is", null)
        .order("created_at", { ascending: false })
        .limit(200),
    ]);
    if (rowError) {
      setError(rowError.message);
      return;
    }
    const ledger = (refs ?? []) as ReferralLedgerRow[];
    const referredIds = [...new Set(ledger.map((row) => row.referred_id))];
    const people = referredIds.length
      ? await client.from("profiles").select("id,email,subscription_status").in("id", referredIds)
      : { data: [], error: null };
    const byId = new Map((people.data ?? []).map((person) => [person.id as string, person]));
    setError(balanceError?.message ?? drawError?.message ?? refError?.message ?? people.error?.message ?? null);
    setAgents((rows ?? []) as AffiliateRow[]);
    setWithdrawals((draws ?? []) as WithdrawalRow[]);
    setReferrals(
      ledger.map((row) => {
        const person = byId.get(row.referred_id);
        return {
          ...row,
          email: (person?.email as string | null) ?? null,
          subscription_status: (person?.subscription_status as string | null) ?? null,
        };
      }),
    );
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
    const promo = cleanCode(code);
    if (!promo) {
      setBusy(false);
      setError("Link code needs 3 to 16 letters or numbers.");
      return;
    }
    const { error } = await browserSupabase().from("agents").insert({
      name: name.trim(),
      email: email.trim(),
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
    const open = withdrawals.find((row) => row.agent_id === agent.id && row.status === "requested");
    if (open) return payWithdrawal(open);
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

  function startEdit(agent: AffiliateRow) {
    setEditing(agent);
    setEditName(agent.name);
    setEditEmail(agent.email ?? "");
    setEditCode(agent.code);
    setEditCommission(String(agent.commission_percent));
    setEditMethod(agent.payout_method ?? "paypal");
    setEditAccount(agent.paypal_email ?? "");
    setEditStatus(agent.status);
    setEditNote(agent.note ?? "");
    setError(null);
  }

  async function saveEdit(event: FormEvent) {
    event.preventDefault();
    if (!editing) return;
    const promo = cleanCode(editCode);
    if (!promo) return setError("Link code needs 3 to 16 letters or numbers.");
    setBusy(true);
    setError(null);
    const { error } = await browserSupabase()
      .from("agents")
      .update({
        name: editName.trim(),
        email: editEmail.trim(),
        code: promo,
        commission_percent: Number(editCommission),
        payout_method: editMethod,
        paypal_email: editAccount.trim() || null,
        status: editStatus,
        note: editNote.trim() || null,
      })
      .eq("id", editing.id);
    setBusy(false);
    if (error) return setError(error.message);
    setNotice(`Updated ${editName.trim()}.`);
    setEditing(null);
    load();
  }

  async function payWithdrawal(row: WithdrawalRow) {
    setError(null);
    const client = browserSupabase();
    const inserted = await client.from("agent_payouts").insert({
      agent_id: row.agent_id,
      amount_cents: row.amount_cents,
      status: "paid",
      note: "Withdrawal",
      paid_at: new Date().toISOString(),
    });
    if (inserted.error) return setError(inserted.error.message);
    const updated = await client
      .from("affiliate_withdrawals")
      .update({ status: "paid", paid_at: new Date().toISOString() })
      .eq("id", row.id);
    if (updated.error) return setError(updated.error.message);
    setNotice(`Paid withdrawal ${money(row.amount_cents)}.`);
    load();
  }

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-leaf-900">Affiliates</h1>
      <p className="mt-2 mb-6 max-w-3xl text-sm text-soil-900/70">
        Each link is one code for the website and the app. Commission is approved when the referred member pays, and due
        drops when you mark a payout or a withdrawal as paid.
      </p>

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card>
          <CardTitle>Affiliates</CardTitle>
          <CardValue>{agents.length.toLocaleString()}</CardValue>
        </Card>
        <Card>
          <CardTitle>Earned</CardTitle>
          <CardValue>{money(Object.values(balances).reduce((sum, row) => sum + row.earned_cents, 0))}</CardValue>
        </Card>
        <Card>
          <CardTitle>Due</CardTitle>
          <CardValue>{money(Object.values(balances).reduce((sum, row) => sum + row.due_cents, 0))}</CardValue>
        </Card>
        <Card>
          <CardTitle>Open withdrawals</CardTitle>
          <CardValue>{withdrawals.filter((row) => row.status === "requested").length.toLocaleString()}</CardValue>
        </Card>
      </div>

      {notice ? <p className="mb-4 text-sm text-leaf-700">{notice}</p> : null}
      {error ? <p className="mb-4 text-sm text-red-600">{error}</p> : null}

      <form onSubmit={create} className="mb-8 grid gap-3 rounded-2xl border border-soil-100 bg-white p-5 md:grid-cols-3">
        <div>
          <Label>Name</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div>
          <Label>Email</Label>
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div>
          <Label>Link code</Label>
          <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="cropplot" required />
          <span className="mt-1 block text-xs text-soil-900/50">
            {cleanCode(code) ? affiliateLink(cleanCode(code) as string) : "3–16 letters or numbers"}
          </span>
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
          One link for web and app. Web annual checkout uses {webCoupon} (10% off). App purchases stay full price.
          The affiliate signs in with this email to see the desk.
        </div>
        <div className="md:col-span-3">
          <Button type="submit" disabled={busy}>
            {busy ? "Creating…" : "Create affiliate"}
          </Button>
        </div>
      </form>

      {editing ? (
        <form onSubmit={saveEdit} className="mb-8 grid gap-3 rounded-2xl border border-soil-100 bg-white p-5 md:grid-cols-3">
          <div className="md:col-span-3 font-semibold text-leaf-900">Edit {editing.name}</div>
          <div>
            <Label>Name</Label>
            <Input value={editName} onChange={(event) => setEditName(event.target.value)} required />
          </div>
          <div>
            <Label>Email</Label>
            <Input type="email" value={editEmail} onChange={(event) => setEditEmail(event.target.value)} required />
          </div>
          <div>
            <Label>Link code</Label>
            <Input value={editCode} onChange={(event) => setEditCode(event.target.value)} required />
            <span className="mt-1 block text-xs text-soil-900/50">
              {cleanCode(editCode) ? affiliateLink(cleanCode(editCode) as string) : "3–16 letters or numbers"}
            </span>
          </div>
          <div>
            <Label>Commission %</Label>
            <Input type="number" min="0" max="100" value={editCommission} onChange={(event) => setEditCommission(event.target.value)} />
          </div>
          <div>
            <Label>Status</Label>
            <select
              value={editStatus}
              onChange={(event) => setEditStatus(event.target.value as "active" | "paused")}
              className="h-10 w-full rounded-xl border border-soil-100 bg-white px-3 text-sm"
            >
              <option value="active">Active</option>
              <option value="paused">Paused</option>
            </select>
          </div>
          <div>
            <Label>Payout</Label>
            <select
              value={editMethod}
              onChange={(event) => setEditMethod(event.target.value as "paypal" | "bank" | "other")}
              className="h-10 w-full rounded-xl border border-soil-100 bg-white px-3 text-sm"
            >
              <option value="paypal">PayPal</option>
              <option value="bank">Bank</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <Label>Payout account</Label>
            <Input value={editAccount} onChange={(event) => setEditAccount(event.target.value)} placeholder="paypal@ or account" />
          </div>
          <div className="md:col-span-2">
            <Label>Note</Label>
            <Input value={editNote} onChange={(event) => setEditNote(event.target.value)} />
          </div>
          <div className="md:col-span-3 flex gap-2">
            <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save affiliate"}</Button>
            <Button type="button" variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
          </div>
        </form>
      ) : null}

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
                  <span className="mt-0.5 block max-w-xs truncate text-xs text-soil-900/50">{affiliateLink(agent.code)}</span>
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
                <TD className="space-x-2">
                  <Button size="sm" variant="secondary" onClick={() => startEdit(agent)}>
                    Edit
                  </Button>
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

      <div className="mt-10 mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-semibold text-leaf-900">Referred members</h2>
        <select
          value={agentFilter}
          onChange={(event) => setAgentFilter(event.target.value)}
          className="h-10 rounded-xl border border-soil-100 bg-white px-3 text-sm"
        >
          <option value="all">All affiliates</option>
          {agents.map((agent) => (
            <option key={agent.id} value={agent.id}>
              {agent.name}
            </option>
          ))}
        </select>
      </div>
      <Table>
        <THead>
          <TR>
            <TH>Affiliate</TH>
            <TH>Member</TH>
            <TH>Joined</TH>
            <TH>Plan</TH>
            <TH>Commission</TH>
            <TH>Status</TH>
          </TR>
        </THead>
        <TBody>
          {referrals
            .filter((row) => agentFilter === "all" || row.agent_id === agentFilter)
            .map((row) => {
              const agent = agents.find((item) => item.id === row.agent_id);
              return (
                <TR key={row.id}>
                  <TD>{agent?.name ?? row.code}</TD>
                  <TD>{row.email ?? "—"}</TD>
                  <TD>{day(row.created_at)}</TD>
                  <TD className="capitalize">{row.subscription_status ?? "—"}</TD>
                  <TD>{money(row.commission_cents)}</TD>
                  <TD>
                    <Badge
                      tone={
                        row.commission_status === "paid"
                          ? "green"
                          : row.commission_status === "approved"
                            ? "blue"
                            : row.commission_status === "refunded"
                              ? "red"
                              : "amber"
                      }
                    >
                      {row.commission_status}
                    </Badge>
                  </TD>
                </TR>
              );
            })}
          {referrals.filter((row) => agentFilter === "all" || row.agent_id === agentFilter).length === 0 ? (
            <TR>
              <TD colSpan={6} className="py-8 text-center text-soil-900/50">
                No referred members yet.
              </TD>
            </TR>
          ) : null}
        </TBody>
      </Table>

      <h2 className="mt-10 mb-3 font-display text-2xl font-semibold text-leaf-900">Withdrawals</h2>
      <Table>
        <THead>
          <TR>
            <TH>Affiliate</TH>
            <TH>Requested</TH>
            <TH>Amount</TH>
            <TH>Status</TH>
            <TH></TH>
          </TR>
        </THead>
        <TBody>
          {withdrawals.map((row) => {
            const agent = agents.find((item) => item.id === row.agent_id);
            return (
              <TR key={row.id}>
                <TD>{agent?.name ?? "—"}</TD>
                <TD>{day(row.created_at)}</TD>
                <TD>{money(row.amount_cents)}</TD>
                <TD className="capitalize">{row.status}</TD>
                <TD>
                  <Button size="sm" variant="primary" disabled={row.status !== "requested"} onClick={() => void payWithdrawal(row)}>
                    {row.status === "requested" ? "Pay" : "Paid"}
                  </Button>
                </TD>
              </TR>
            );
          })}
          {withdrawals.length === 0 ? (
            <TR>
              <TD colSpan={5} className="py-8 text-center text-soil-900/50">
                No withdrawal requests.
              </TD>
            </TR>
          ) : null}
        </TBody>
      </Table>
    </div>
  );
}
