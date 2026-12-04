"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardTitle, CardValue } from "@/components/ui/card";
import { Sheet } from "@/components/ui/sheet";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { day, type AiLogRow } from "@/lib/admin";
import { browserSupabase } from "@/lib/supabase-browser";
import { useEffect, useMemo, useState } from "react";

export default function AiLogsPage() {
  const [rows, setRows] = useState<AiLogRow[]>([]);
  const [selected, setSelected] = useState<AiLogRow | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data } = await browserSupabase()
        .from("diagnoses")
        .select(
          "id,user_id,plant_slug,image_key,diagnosed_disease,confidence_score,omri_solution,tokens_used,cost_usd,user_feedback,created_at",
        )
        .order("created_at", { ascending: false })
        .limit(200);
      if (!cancelled) setRows((data ?? []) as AiLogRow[]);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const totals = useMemo(() => {
    const cost = rows.reduce((sum, r) => sum + (Number(r.cost_usd) || 0), 0);
    const tokens = rows.reduce((sum, r) => sum + (Number(r.tokens_used) || 0), 0);
    const inaccurate = rows.filter((r) => r.user_feedback === "inaccurate").length;
    return { cost, tokens, count: rows.length, inaccurate };
  }, [rows]);

  return (
    <div>
      <h1 className="mb-6 font-display text-3xl font-semibold text-leaf-900">AI & OMRI Logs</h1>

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card>
          <CardTitle>Diagnoses</CardTitle>
          <CardValue>{totals.count.toLocaleString()}</CardValue>
        </Card>
        <Card>
          <CardTitle>Tokens</CardTitle>
          <CardValue>{totals.tokens.toLocaleString()}</CardValue>
        </Card>
        <Card>
          <CardTitle>Est. cost</CardTitle>
          <CardValue>${totals.cost.toFixed(2)}</CardValue>
        </Card>
        <Card>
          <CardTitle>Marked inaccurate</CardTitle>
          <CardValue>{totals.inaccurate.toLocaleString()}</CardValue>
        </Card>
      </div>

      <Table>
        <THead>
          <TR>
            <TH>When</TH>
            <TH>Plant</TH>
            <TH>Diagnosis</TH>
            <TH>Confidence</TH>
            <TH>Tokens</TH>
            <TH>Cost</TH>
            <TH>Feedback</TH>
          </TR>
        </THead>
        <TBody>
          {rows.map((row) => (
            <TR key={row.id} className="cursor-pointer hover:bg-soil-50" onClick={() => setSelected(row)}>
              <TD>{day(row.created_at)}</TD>
              <TD>{row.plant_slug ?? "—"}</TD>
              <TD className="font-medium text-soil-900">{row.diagnosed_disease ?? "—"}</TD>
              <TD>
                {row.confidence_score != null ? (
                  <Badge tone={row.confidence_score >= 0.7 ? "green" : "amber"}>
                    {Math.round(row.confidence_score * 100)}%
                  </Badge>
                ) : (
                  "—"
                )}
              </TD>
              <TD>{row.tokens_used ?? "—"}</TD>
              <TD>{row.cost_usd != null ? `$${Number(row.cost_usd).toFixed(4)}` : "—"}</TD>
              <TD>
                {row.user_feedback === "helpful" ? (
                  <Badge tone="green">helpful</Badge>
                ) : row.user_feedback === "inaccurate" ? (
                  <Badge tone="amber">inaccurate</Badge>
                ) : (
                  "—"
                )}
              </TD>
            </TR>
          ))}
          {rows.length === 0 ? (
            <TR>
              <TD colSpan={7} className="py-8 text-center text-soil-900/50">
                No diagnoses yet.
              </TD>
            </TR>
          ) : null}
        </TBody>
      </Table>

      {selected ? (
        <Sheet
          open
          onOpenChange={(open) => !open && setSelected(null)}
          title={selected.diagnosed_disease ?? "Diagnosis"}
          description={day(selected.created_at)}
        >
          <div className="space-y-3 text-sm">
            <Field label="Plant" value={selected.plant_slug ?? "—"} />
            <Field
              label="Confidence"
              value={selected.confidence_score != null ? `${Math.round(selected.confidence_score * 100)}%` : "—"}
            />
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-soil-900/60">OMRI solution</p>
              <pre className="overflow-x-auto rounded-xl bg-white p-3 text-xs ring-1 ring-soil-100">
                {selected.omri_solution ? JSON.stringify(selected.omri_solution, null, 2) : "—"}
              </pre>
            </div>
          </div>
        </Sheet>
      ) : null}
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between rounded-xl bg-white p-3 ring-1 ring-soil-100">
      <span className="text-soil-900/50">{label}</span>
      <span className="font-medium text-soil-900">{value}</span>
    </div>
  );
}
