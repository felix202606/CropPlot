"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { browserSupabase } from "@/lib/supabase-browser";
import { useCallback, useEffect, useState } from "react";

const PRODUCTS = [
  { slug: "neem-oil-spray", title: "Neem Oil Spray" },
  { slug: "baking-soda-mix", title: "Baking Soda Mix" },
  { slug: "garlic-chili", title: "Garlic Chili Repellent" },
  { slug: "dish-soap-aphid", title: "Dish Soap Aphid Wash" },
] as const;

type Row = { slug: string; amazon_url: string | null };

export default function ToolkitPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error: loadError } = await browserSupabase().from("toolkit_products").select("slug,amazon_url");
    if (loadError) {
      setError(loadError.message);
      return;
    }
    setError(null);
    setRows((data ?? []) as Row[]);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-leaf-900">Organic toolkit</h1>
      <p className="mt-2 max-w-2xl text-sm text-soil-900/70">
        Paste an Amazon affiliate link for each home recipe. The app shows a shop button only when a link is saved.
      </p>
      {notice ? <p className="mt-4 text-sm text-leaf-700">{notice}</p> : null}
      {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}
      <div className="mt-6 grid gap-4">
        {PRODUCTS.map((product) => (
          <ProductRow
            key={product.slug}
            slug={product.slug}
            title={product.title}
            url={rows.find((row) => row.slug === product.slug)?.amazon_url ?? ""}
            onSaved={(message) => {
              setNotice(message);
              void load();
            }}
          />
        ))}
      </div>
    </div>
  );
}

function ProductRow({
  slug,
  title,
  url,
  onSaved,
}: {
  slug: string;
  title: string;
  url: string;
  onSaved: (message: string) => void;
}) {
  const [value, setValue] = useState(url);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setValue(url);
  }, [url]);

  async function save() {
    setBusy(true);
    setError(null);
    const { error: saveError } = await browserSupabase().from("toolkit_products").upsert({
      slug,
      title,
      amazon_url: value.trim() || null,
      updated_at: new Date().toISOString(),
    });
    setBusy(false);
    if (saveError) return setError(saveError.message);
    onSaved(`${title} saved.`);
  }

  return (
    <section className="rounded-2xl bg-white p-4 ring-1 ring-soil-100">
      <h2 className="font-semibold text-soil-900">{title}</h2>
      <div className="mt-3">
        <Label>Amazon link</Label>
        <Input value={value} onChange={(event) => setValue(event.target.value)} placeholder="https://www.amazon.com/…" />
      </div>
      {error ? <p className="mt-2 text-sm text-red-600">{error}</p> : null}
      <Button type="button" className="mt-3" onClick={() => void save()} disabled={busy}>
        {busy ? "Saving…" : "Save"}
      </Button>
    </section>
  );
}
