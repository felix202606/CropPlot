"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { browserSupabase } from "@/lib/supabase-browser";
import { useCallback, useEffect, useState } from "react";

const LOCALES = [
  { code: "en", label: "English" },
  { code: "fr", label: "French" },
  { code: "de", label: "German" },
  { code: "zh-Hant", label: "中文" },
] as const;

const SLOTS = [1, 2, 3] as const;

type SlideRow = {
  slot: number;
  locale: string;
  image_url: string | null;
  link_url: string | null;
};

export default function HomeBannersPage() {
  const [locale, setLocale] = useState<(typeof LOCALES)[number]["code"]>("en");
  const [rows, setRows] = useState<SlideRow[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error: loadError } = await browserSupabase()
      .from("home_slides")
      .select("slot,locale,image_url,link_url")
      .order("slot");
    if (loadError) {
      setError(loadError.message);
      return;
    }
    setError(null);
    setRows((data ?? []) as SlideRow[]);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div>
      <h1 className="font-display text-3xl font-semibold text-leaf-900">Home banners</h1>
      <p className="mt-2 max-w-2xl text-sm text-soil-900/70">
        Three scrolling images on the app home screen. Upload a separate set for each language. A language with no
        image uses the English banner for that slot.
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        {LOCALES.map((item) => (
          <Button
            key={item.code}
            type="button"
            variant={locale === item.code ? "primary" : "secondary"}
            onClick={() => setLocale(item.code)}
          >
            {item.label}
          </Button>
        ))}
      </div>

      {notice ? <p className="mt-4 text-sm text-leaf-700">{notice}</p> : null}
      {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {SLOTS.map((slot) => (
          <SlotEditor
            key={`${locale}-${slot}`}
            slot={slot}
            locale={locale}
            row={rows.find((row) => row.slot === slot && row.locale === locale)}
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

function SlotEditor({
  slot,
  locale,
  row,
  onSaved,
}: {
  slot: number;
  locale: string;
  row?: SlideRow;
  onSaved: (message: string) => void;
}) {
  const [link, setLink] = useState(row?.link_url ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(row?.image_url ?? null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLink(row?.link_url ?? "");
    setPreview(row?.image_url ?? null);
    setFile(null);
  }, [row?.image_url, row?.link_url]);

  function choose(next: File | null) {
    setFile(next);
    if (!next) return;
    setPreview(URL.createObjectURL(next));
  }

  async function save() {
    setBusy(true);
    setError(null);
    const client = browserSupabase();
    let imageUrl = row?.image_url ?? null;
    if (file) {
      const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${locale}/${slot}-${Date.now()}.${ext}`;
      const uploaded = await client.storage.from("home-banners").upload(path, file, {
        cacheControl: "3600",
        contentType: file.type || "image/jpeg",
      });
      if (uploaded.error) {
        setBusy(false);
        setError(uploaded.error.message);
        return;
      }
      imageUrl = client.storage.from("home-banners").getPublicUrl(path).data.publicUrl;
    }
    const { error: saveError } = await client.from("home_slides").upsert({
      slot,
      locale,
      image_url: imageUrl,
      link_url: link.trim() || null,
      updated_at: new Date().toISOString(),
    });
    setBusy(false);
    if (saveError) return setError(saveError.message);
    setFile(null);
    onSaved(`Banner ${slot} saved.`);
  }

  async function clearImage() {
    setBusy(true);
    setError(null);
    const { error: saveError } = await browserSupabase().from("home_slides").upsert({
      slot,
      locale,
      image_url: null,
      link_url: link.trim() || null,
      updated_at: new Date().toISOString(),
    });
    setBusy(false);
    if (saveError) return setError(saveError.message);
    setPreview(null);
    setFile(null);
    onSaved(`Banner ${slot} image removed.`);
  }

  return (
    <section className="rounded-2xl bg-white p-4 ring-1 ring-soil-100">
      <h2 className="font-semibold text-soil-900">Banner {slot}</h2>
      <div className="mt-3 flex h-36 items-center justify-center overflow-hidden rounded-xl bg-soil-50">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="text-sm text-soil-900/40">No image</span>
        )}
      </div>
      <div className="mt-3">
        <Label>Image</Label>
        <Input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => choose(event.target.files?.[0] ?? null)} />
      </div>
      <div className="mt-3">
        <Label>Link</Label>
        <Input value={link} onChange={(event) => setLink(event.target.value)} placeholder="https://cropplot.com/pricing" />
      </div>
      {error ? <p className="mt-2 text-sm text-red-600">{error}</p> : null}
      <div className="mt-3 flex gap-2">
        <Button type="button" onClick={() => void save()} disabled={busy}>
          {busy ? "Saving…" : "Save"}
        </Button>
        <Button type="button" variant="secondary" onClick={() => void clearImage()} disabled={busy || !preview}>
          Remove
        </Button>
      </div>
    </section>
  );
}
