"use client";

import { Card, CardTitle, CardValue } from "@/components/ui/card";
import { browserSupabase } from "@/lib/supabase-browser";
import { annualizedUsd, usd } from "@/lib/admin";
import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Stats = {
  users: number;
  activeSubs: number;
  arrUsd: number;
  aiRuns: number;
  signups: { day: string; count: number }[];
  byProvider: { provider: string; count: number }[];
  north: number;
  south: number;
  unsetHemisphere: number;
};

const PROVIDER_COLORS: Record<string, string> = {
  apple: "#2b2118",
  google: "#3fa45a",
  stripe: "#635bff",
  manual: "#f7b733",
};

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const client = browserSupabase();
      const since = new Date(Date.now() - 30 * 86400000).toISOString();

      const [usersRes, subsRes, aiRes, signupRes, northRes, southRes] = await Promise.all([
        client.from("profiles").select("id", { count: "exact", head: true }),
        client
          .from("profiles")
          .select("payment_provider,subscription_status,plan_interval")
          .in("subscription_status", ["active", "trialing"]),
        client.from("diagnoses").select("id", { count: "exact", head: true }),
        client.from("profiles").select("created_at").gte("created_at", since),
        client.from("profiles").select("id", { count: "exact", head: true }).eq("hemisphere", "N"),
        client.from("profiles").select("id", { count: "exact", head: true }).eq("hemisphere", "S"),
      ]);

      const subs = subsRes.data ?? [];
      const arr = subs.reduce((sum, row) => sum + annualizedUsd(row.plan_interval as string | null), 0);

      const providerCounts = new Map<string, number>();
      for (const row of subs) {
        const key = (row.payment_provider as string) || "unset";
        providerCounts.set(key, (providerCounts.get(key) ?? 0) + 1);
      }

      const dayCounts = new Map<string, number>();
      for (let i = 29; i >= 0; i--) {
        const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
        dayCounts.set(d, 0);
      }
      for (const row of signupRes.data ?? []) {
        const d = (row.created_at as string).slice(0, 10);
        if (dayCounts.has(d)) dayCounts.set(d, (dayCounts.get(d) ?? 0) + 1);
      }

      if (cancelled) return;
      setStats({
        users: usersRes.count ?? 0,
        activeSubs: subs.length,
        arrUsd: arr,
        aiRuns: aiRes.count ?? 0,
        signups: [...dayCounts].map(([day, count]) => ({ day: day.slice(5), count })),
        byProvider: [...providerCounts].map(([provider, count]) => ({ provider, count })),
        north: northRes.count ?? 0,
        south: southRes.count ?? 0,
        unsetHemisphere: Math.max(0, (usersRes.count ?? 0) - (northRes.count ?? 0) - (southRes.count ?? 0)),
      });
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      <h1 className="mb-6 font-display text-3xl font-semibold text-leaf-900">Dashboard</h1>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card>
          <CardTitle>Users</CardTitle>
          <CardValue>{stats ? stats.users.toLocaleString() : "—"}</CardValue>
        </Card>
        <Card>
          <CardTitle>Active Pro</CardTitle>
          <CardValue>{stats ? stats.activeSubs.toLocaleString() : "—"}</CardValue>
        </Card>
        <Card>
          <CardTitle>ARR</CardTitle>
          <CardValue>{stats ? usd(stats.arrUsd) : "—"}</CardValue>
        </Card>
        <Card>
          <CardTitle>AI diagnoses</CardTitle>
          <CardValue>{stats ? stats.aiRuns.toLocaleString() : "—"}</CardValue>
        </Card>
      </div>
      <p className="mt-4 text-sm text-soil-900/60">
        Hemisphere · North {stats ? stats.north.toLocaleString() : "—"} · South{" "}
        {stats ? stats.south.toLocaleString() : "—"} · Unset {stats ? stats.unsetHemisphere.toLocaleString() : "—"}
      </p>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardTitle>Signups · last 30 days</CardTitle>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats?.signups ?? []} margin={{ left: -20, right: 8, top: 8 }}>
                <defs>
                  <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3fa45a" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#3fa45a" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f2ebe0" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: "#2b211899" }} interval={4} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#2b211899" }} width={32} />
                <Tooltip />
                <Area type="monotone" dataKey="count" stroke="#2e8747" fill="url(#g)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardTitle>Active Pro by channel</CardTitle>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.byProvider ?? []} margin={{ left: -20, right: 8, top: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f2ebe0" vertical={false} />
                <XAxis dataKey="provider" tick={{ fontSize: 11, fill: "#2b211899" }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#2b211899" }} width={32} />
                <Tooltip />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {(stats?.byProvider ?? []).map((entry) => (
                    <Cell key={entry.provider} fill={PROVIDER_COLORS[entry.provider] ?? "#3fa45a"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}
