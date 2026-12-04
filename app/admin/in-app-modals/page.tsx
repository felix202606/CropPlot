"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import type { ModalRow } from "@/lib/admin";
import { browserSupabase } from "@/lib/supabase-browser";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";

type Draft = {
  audience: "web" | "app";
  plan_audience: "all" | "free" | "pro";
  name: string;
  target_hemisphere: "ALL" | "N" | "S";
  show_frequency: "once" | "daily" | "every_launch";
  title: string;
  body: string;
  image_url: string;
  action_route: string;
  cta_label: string;
  active: boolean;
};

const emptyDraft: Draft = {
  audience: "app",
  plan_audience: "all",
  name: "",
  target_hemisphere: "ALL",
  show_frequency: "once",
  title: "",
  body: "",
  image_url: "",
  action_route: "",
  cta_label: "",
  active: false,
};

export default function ModalsPage() {
  const [rows, setRows] = useState<ModalRow[]>([]);
  const [editing, setEditing] = useState<ModalRow | null>(null);
  const [creating, setCreating] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data } = await browserSupabase()
      .from("banners")
      .select(
        "id,audience,plan_audience,name,target_hemisphere,show_frequency,title,body,image_url,action_route,cta_label,cta_url,active,starts_at,ends_at,created_at",
      )
      .order("created_at", { ascending: false });
    setRows((data ?? []) as ModalRow[]);
  }, []);

  useEffect(() => {
    void (async () => {
      await load();
    })();
  }, [load]);

  async function toggle(row: ModalRow) {
    await browserSupabase().from("banners").update({ active: !row.active }).eq("id", row.id);
    load();
  }

  async function remove(row: ModalRow) {
    await browserSupabase().from("banners").delete().eq("id", row.id);
    setNotice("Modal deleted.");
    load();
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-3xl font-semibold text-leaf-900">In-App Modals</h1>
        <Button onClick={() => setCreating(true)}>
          <Plus className="h-4 w-4" />
          New modal
        </Button>
      </div>

      {notice ? <p className="mb-4 text-sm text-leaf-700">{notice}</p> : null}

      <Table>
        <THead>
          <TR>
            <TH>Title</TH>
            <TH>Where</TH>
            <TH>Target</TH>
            <TH>Active</TH>
            <TH></TH>
          </TR>
        </THead>
        <TBody>
          {rows.map((row) => (
            <TR key={row.id}>
              <TD className="whitespace-normal font-medium text-soil-900">
                {row.title}
                <span className="mt-0.5 block max-w-48 truncate text-xs text-soil-900/50">{row.body}</span>
              </TD>
              <TD><Badge tone={row.audience === "app" ? "green" : "blue"}>{row.audience}</Badge></TD>
              <TD className="capitalize">
                {row.plan_audience} · {row.target_hemisphere === "ALL" ? "both" : row.target_hemisphere} ·{" "}
                {row.show_frequency.replace("_", " ")}
              </TD>
              <TD><Switch checked={row.active} onCheckedChange={() => toggle(row)} /></TD>
              <TD>
                <div className="flex gap-2">
                  <Button size="sm" variant="secondary" onClick={() => setEditing(row)}>
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => remove(row)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </TD>
            </TR>
          ))}
          {rows.length === 0 ? (
            <TR>
              <TD colSpan={5} className="py-8 text-center text-soil-900/50">
                No modals yet.
              </TD>
            </TR>
          ) : null}
        </TBody>
      </Table>

      {creating ? (
        <ModalForm
          onClose={() => setCreating(false)}
          onDone={() => {
            setNotice("Modal created.");
            setCreating(false);
            load();
          }}
        />
      ) : null}

      {editing ? (
        <ModalForm
          existing={editing}
          onClose={() => setEditing(null)}
          onDone={() => {
            setNotice("Modal updated.");
            setEditing(null);
            load();
          }}
        />
      ) : null}
    </div>
  );
}

function ModalForm({
  existing,
  onClose,
  onDone,
}: {
  existing?: ModalRow;
  onClose: () => void;
  onDone: () => void;
}) {
  const [draft, setDraft] = useState<Draft>(
    existing
      ? {
          audience: existing.audience,
          plan_audience: existing.plan_audience,
          name: existing.name ?? "",
          target_hemisphere: existing.target_hemisphere,
          show_frequency: existing.show_frequency,
          title: existing.title,
          body: existing.body,
          image_url: existing.image_url ?? "",
          action_route: existing.action_route ?? "",
          cta_label: existing.cta_label ?? "",
          active: existing.active,
        }
      : emptyDraft,
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function set<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const payload = {
      audience: draft.audience,
      plan_audience: draft.plan_audience,
      name: draft.name.trim() || null,
      target_hemisphere: draft.target_hemisphere,
      show_frequency: draft.show_frequency,
      title: draft.title.trim(),
      body: draft.body.trim(),
      image_url: draft.image_url.trim() || null,
      action_route: draft.action_route.trim() || null,
      cta_label: draft.cta_label.trim() || null,
      active: draft.active,
    };
    const client = browserSupabase();
    const { error } = existing
      ? await client.from("banners").update(payload).eq("id", existing.id)
      : await client.from("banners").insert(payload);
    setBusy(false);
    if (error) return setError(error.message);
    onDone();
  }

  return (
    <Sheet open onOpenChange={(open) => !open && onClose()} title={existing ? "Edit modal" : "New modal"}>
      <form onSubmit={save} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Where</Label>
            <select
              value={draft.audience}
              onChange={(e) => set("audience", e.target.value as Draft["audience"])}
              className="h-10 w-full rounded-xl border border-soil-100 bg-white px-3 text-sm"
            >
              <option value="app">App</option>
              <option value="web">Web</option>
            </select>
          </div>
          <div>
            <Label>Audience</Label>
            <select
              value={draft.plan_audience}
              onChange={(e) => set("plan_audience", e.target.value as Draft["plan_audience"])}
              className="h-10 w-full rounded-xl border border-soil-100 bg-white px-3 text-sm capitalize"
            >
              <option value="all">All</option>
              <option value="free">Free</option>
              <option value="pro">Pro</option>
            </select>
          </div>
        </div>
        <div>
          <Label>Internal name</Label>
          <Input value={draft.name} onChange={(e) => set("name", e.target.value)} placeholder="Spring annual 30% off" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Hemisphere</Label>
            <select
              value={draft.target_hemisphere}
              onChange={(e) => set("target_hemisphere", e.target.value as Draft["target_hemisphere"])}
              className="h-10 w-full rounded-xl border border-soil-100 bg-white px-3 text-sm"
            >
              <option value="ALL">Both</option>
              <option value="N">North</option>
              <option value="S">South</option>
            </select>
          </div>
          <div>
            <Label>Show</Label>
            <select
              value={draft.show_frequency}
              onChange={(e) => set("show_frequency", e.target.value as Draft["show_frequency"])}
              className="h-10 w-full rounded-xl border border-soil-100 bg-white px-3 text-sm"
            >
              <option value="once">Once</option>
              <option value="daily">Daily</option>
              <option value="every_launch">Every launch</option>
            </select>
          </div>
        </div>
        <div>
          <Label>Title</Label>
          <Input value={draft.title} onChange={(e) => set("title", e.target.value)} required />
        </div>
        <div>
          <Label>Body</Label>
          <Textarea rows={3} value={draft.body} onChange={(e) => set("body", e.target.value)} />
        </div>
        <div>
          <Label>Image URL</Label>
          <Input value={draft.image_url} onChange={(e) => set("image_url", e.target.value)} placeholder="https://…" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Action route</Label>
            <Input value={draft.action_route} onChange={(e) => set("action_route", e.target.value)} placeholder="/pricing" />
          </div>
          <div>
            <Label>Button label</Label>
            <Input value={draft.cta_label} onChange={(e) => set("cta_label", e.target.value)} placeholder="Upgrade" />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Switch checked={draft.active} onCheckedChange={(value) => set("active", value)} />
          <span className="text-sm text-soil-900/70">Active</span>
        </div>
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <Button type="submit" className="w-full" disabled={busy}>
          {busy ? "Saving…" : existing ? "Save changes" : "Create modal"}
        </Button>
      </form>
    </Sheet>
  );
}
