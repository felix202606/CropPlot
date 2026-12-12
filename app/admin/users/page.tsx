"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet } from "@/components/ui/sheet";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { day, type UserRow } from "@/lib/admin";
import { hasProAccess } from "@/lib/subscription";
import { browserSupabase } from "@/lib/supabase-browser";
import { useCallback, useEffect, useState } from "react";

const PAGE_SIZE = 25;
const SUB_STATUSES = ["active", "trialing", "past_due", "canceled", "expired", "inactive"] as const;

export default function UsersPage() {
  const [rows, setRows] = useState<UserRow[]>([]);
  const [plans, setPlans] = useState<Record<string, string>>({});
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<UserRow | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const client = browserSupabase();
    const term = search.trim();
    const columns = [
      "id,email,display_name,role,referral_code,usda_zone,hemisphere,unit_system,ai_credits,fcm_token,last_active_at,created_at,subscription_status,plan_interval,payment_provider,current_period_end,referred_by_code,stripe_customer_id",
      "id,email,display_name,role,referral_code,usda_zone,hemisphere,ai_credits,fcm_token,created_at,subscription_status,plan_interval,payment_provider,current_period_end,referred_by_code,stripe_customer_id",
      "id,email,display_name,role,referral_code,usda_zone,hemisphere,ai_credits,fcm_token,created_at",
    ];

    let data: UserRow[] | null = null;
    let count: number | null = null;
    let errorMessage: string | null = null;
    for (const columnList of columns) {
      let query = client
        .from("profiles")
        .select(columnList, { count: "exact" })
        .order("created_at", { ascending: false })
        .range(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE - 1);
      if (term) {
        query = query.or(`email.ilike.%${term}%,display_name.ilike.%${term}%,referral_code.ilike.%${term}%`);
      }
      const result = await query;
      if (!result.error) {
        data = (result.data ?? []) as unknown as UserRow[];
        count = result.count;
        errorMessage = null;
        break;
      }
      errorMessage = result.error.message;
      const missing = /does not exist/i.test(result.error.message);
      if (!missing) break;
    }

    if (errorMessage) {
      setRows([]);
      setTotal(0);
      setPlans({});
      setLoadError(errorMessage);
      setLoading(false);
      return;
    }
    setLoadError(null);
    const users = data ?? [];
    setRows(users);
    setTotal(count ?? 0);

    const fromProfile = users.some((user) => "subscription_status" in user);
    if (fromProfile) {
      const map: Record<string, string> = {};
      for (const user of users) {
        if (!user.email || !hasProAccess(user.subscription_status, user.current_period_end)) continue;
        const provider = user.payment_provider ?? "pro";
        map[user.email.toLowerCase()] =
          user.subscription_status === "canceled" ? `Pro · ${provider} · until period end` : `Pro · ${provider}`;
      }
      setPlans(map);
      setLoading(false);
      return;
    }

    const emails = users.map((u) => u.email).filter(Boolean) as string[];
    if (emails.length) {
      const { data: subs } = await client
        .from("subscriptions")
        .select("email,status,provider")
        .in("email", emails);
      const map: Record<string, string> = {};
      for (const s of subs ?? []) {
        if (s.status === "active" || s.status === "trialing") {
          map[(s.email as string).toLowerCase()] = `Pro · ${s.provider}`;
        }
      }
      setPlans(map);
    } else {
      setPlans({});
    }
    setLoading(false);
  }, [page, search]);

  useEffect(() => {
    void (async () => {
      await load();
    })();
  }, [load]);

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-semibold text-leaf-900">Users & Credits</h1>
        <Input
          placeholder="Search email, name, or invite code"
          value={search}
          onChange={(event) => {
            setPage(0);
            setSearch(event.target.value);
          }}
          className="w-72"
        />
      </div>

      {notice ? <p className="mb-4 text-sm text-leaf-700">{notice}</p> : null}
      {loadError ? <p className="mb-4 text-sm text-red-700">{loadError}</p> : null}

      <Table>
        <THead>
          <TR>
            <TH>Email</TH>
            <TH>Plan</TH>
            <TH>Credits</TH>
            <TH>Zone</TH>
            <TH>Hemi</TH>
            <TH>Role</TH>
            <TH>Joined</TH>
          </TR>
        </THead>
        <TBody>
          {rows.map((user) => (
            <TR
              key={user.id}
              className="cursor-pointer hover:bg-soil-50"
              onClick={() => setSelected(user)}
            >
              <TD>
                <div className="font-medium text-soil-900">{user.email ?? "—"}</div>
                {user.display_name ? <div className="text-xs text-soil-900/50">{user.display_name}</div> : null}
              </TD>
              <TD>
                {plans[(user.email ?? "").toLowerCase()] ? (
                  <Badge tone="green">{plans[(user.email ?? "").toLowerCase()]}</Badge>
                ) : (
                  <Badge tone="gray">Free</Badge>
                )}
              </TD>
              <TD>{user.ai_credits}</TD>
              <TD>{user.usda_zone ?? "—"}</TD>
              <TD>{user.hemisphere ?? "—"}</TD>
              <TD>
                {user.role === "admin" ? <Badge tone="blue">admin</Badge> : <span className="text-soil-900/50">user</span>}
              </TD>
              <TD>{day(user.created_at)}</TD>
            </TR>
          ))}
          {!loading && rows.length === 0 ? (
            <TR>
              <TD colSpan={7} className="py-8 text-center text-soil-900/50">
                No users found.
              </TD>
            </TR>
          ) : null}
        </TBody>
      </Table>

      <div className="mt-4 flex items-center justify-between text-sm text-soil-900/60">
        <span>
          {total.toLocaleString()} users · page {page + 1} / {pages}
        </span>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={page + 1 >= pages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      </div>

      {selected ? (
        <UserSheet
          user={selected}
          onClose={() => setSelected(null)}
          onDone={(message) => {
            setNotice(message);
            setSelected(null);
            load();
          }}
        />
      ) : null}
    </div>
  );
}

function UserSheet({
  user,
  onClose,
  onDone,
}: {
  user: UserRow;
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const [credits, setCredits] = useState("3");
  const [status, setStatus] = useState<string>("active");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [referredBy, setReferredBy] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      const { data } = await browserSupabase()
        .from("referrals")
        .select("code")
        .eq("referred_id", user.id)
        .maybeSingle();
      if (!active) return;
      setReferredBy((data?.code as string | undefined) ?? null);
    })();
    return () => {
      active = false;
    };
  }, [user.id]);

  async function addCredits() {
    setBusy(true);
    setError(null);
    const delta = Number(credits);
    const { error } = await browserSupabase()
      .from("profiles")
      .update({ ai_credits: user.ai_credits + delta })
      .eq("id", user.id);
    setBusy(false);
    if (error) return setError(error.message);
    onDone(`Gave ${user.email} ${delta} AI credits.`);
  }

  async function setSubscription() {
    setBusy(true);
    setError(null);
    const client = browserSupabase();
    const email = (user.email ?? "").toLowerCase();
    const { data: existing } = await client
      .from("subscriptions")
      .select("id")
      .eq("email", email)
      .maybeSingle();

    const payload = {
      email,
      user_id: user.id,
      provider: "manual",
      source: "manual",
      status,
      grant_note: "Set from admin",
    };

    const { error } = existing
      ? await client.from("subscriptions").update({ status, grant_note: "Set from admin" }).eq("id", existing.id)
      : await client.from("subscriptions").insert(payload);

    setBusy(false);
    if (error) return setError(error.message);
    onDone(`Set ${user.email} subscription to ${status}.`);
  }

  return (
    <Sheet open onOpenChange={(open) => !open && onClose()} title={user.email ?? "User"} description={`Invite code ${user.referral_code}`}>
      <div className="grid grid-cols-2 gap-3 text-sm">
        <Detail label="Name" value={user.display_name ?? "—"} />
        <Detail label="Role" value={user.role} />
        <Detail label="AI credits" value={String(user.ai_credits)} />
        <Detail label="USDA zone" value={user.usda_zone ?? "—"} />
        <Detail label="Hemisphere" value={user.hemisphere === "N" ? "North" : user.hemisphere === "S" ? "South" : "—"} />
        {"unit_system" in user ? (
          <Detail label="Units" value={user.unit_system === "metric" ? "Metric" : user.unit_system === "imperial" ? "Imperial" : "—"} />
        ) : null}
        {"last_active_at" in user ? <Detail label="Last active" value={day(user.last_active_at ?? null)} /> : null}
        <Detail label="Joined" value={day(user.created_at)} />
        <Detail label="Push token" value={user.fcm_token ? "set" : "—"} />
        <Detail label="Referred by" value={referredBy ?? "—"} />
      </div>

      <div className="mt-4 rounded-2xl border border-soil-100 bg-white p-4">
        <Label>Add AI credits</Label>
        <div className="flex gap-2">
          <Input type="number" value={credits} onChange={(event) => setCredits(event.target.value)} />
          <Button onClick={addCredits} disabled={busy}>
            Add
          </Button>
        </div>
      </div>

      <div className="mt-3 rounded-2xl border border-soil-100 bg-white p-4">
        <Label>Set subscription status (manual)</Label>
        <div className="flex gap-2">
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="h-10 flex-1 rounded-xl border border-soil-100 bg-white px-3 text-sm"
          >
            {SUB_STATUSES.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
          <Button onClick={setSubscription} disabled={busy}>
            Apply
          </Button>
        </div>
        <p className="mt-2 text-xs text-soil-900/50">
          Manual grants do not touch Stripe or the app stores. Real purchases flow in through the webhooks.
        </p>
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}
    </Sheet>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white p-3 ring-1 ring-soil-100">
      <p className="text-xs uppercase tracking-wide text-soil-900/50">{label}</p>
      <p className="mt-0.5 font-medium text-soil-900">{value}</p>
    </div>
  );
}
