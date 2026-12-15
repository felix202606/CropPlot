"use client";

import { agentOfferActive, readStoredReferral } from "@/lib/growth";
import { browserSupabase } from "@/lib/supabase-browser";
import { readStoredWinback } from "@/lib/winback";
import { useEffect, useState } from "react";

export function CheckoutButton({
  interval,
  highlighted,
}: {
  interval: "monthly" | "annual";
  highlighted?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [offer, setOffer] = useState<"full" | "agent" | "winback">("full");

  useEffect(() => {
    if (interval !== "annual") return;
    if (readStoredWinback()) setOffer("winback");
    else if (agentOfferActive()) setOffer("agent");
  }, [interval]);

  async function start() {
    setError(null);
    const { data } = await browserSupabase().auth.getSession();
    if (!data.session) {
      readStoredWinback();
      window.location.href = "/account/";
      return;
    }
    setBusy(true);
    const response = await fetch("/api/checkout/", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${data.session.access_token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        interval,
        userId: data.session.user.id,
        userEmail: data.session.user.email,
        referralCode: readStoredReferral(),
        winbackToken: interval === "annual" ? readStoredWinback() : null,
        locale: navigator.language,
      }),
    });
    const payload = (await response.json().catch(() => null)) as { url?: string; error?: string } | null;
    if (!response.ok || !payload?.url) {
      setBusy(false);
      setError(payload?.error ?? "Checkout is not available yet.");
      return;
    }
    window.location.href = payload.url;
  }

  return (
    <div className="mt-3">
      <button
        type="button"
        onClick={() => void start()}
        disabled={busy}
        className={`w-full whitespace-nowrap rounded-full border px-5 py-3 text-center text-sm font-semibold disabled:opacity-60 ${
          highlighted
            ? "border-white/40 text-white hover:bg-white/10"
            : "border-leaf-600 text-leaf-700 hover:bg-leaf-50"
        }`}
      >
        {busy
          ? "Opening checkout…"
          : offer === "winback"
            ? "Get Annual Pro for $39.99"
            : offer === "agent"
              ? "Get Annual Pro for $44.99"
              : "Subscribe on the web"}
      </button>
      {error ? (
        <p className={`mt-2 text-center text-xs ${highlighted ? "text-leaf-100" : "text-red-700"}`}>{error}</p>
      ) : null}
    </div>
  );
}
