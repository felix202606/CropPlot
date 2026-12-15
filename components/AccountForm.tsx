"use client";

import { trackEvent } from "@/lib/analytics";
import { browserSupabase, syncProfileName } from "@/lib/supabase-browser";
import { syncGrowth } from "@/lib/growth";
import { readStoredWinback } from "@/lib/winback";
import { hasProAccess } from "@/lib/subscription";
import type { Session } from "@supabase/supabase-js";
import { useEffect, useRef, useState, type FormEvent } from "react";

function supabase() {
  return browserSupabase();
}

export function AccountForm() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [plan, setPlan] = useState<"Free" | "Pro" | null>(null);
  const [provider, setProvider] = useState<string | null>(null);
  const [invite, setInvite] = useState<{ code: string; invited: number } | null>(null);
  const [portalBusy, setPortalBusy] = useState(false);
  const [winback, setWinback] = useState<string | null>(null);
  const [resendIn, setResendIn] = useState(0);
  const codeInput = useRef<HTMLInputElement>(null);
  const triedCode = useRef("");

  useEffect(() => {
    setWinback(readStoredWinback());
  }, [session]);

  useEffect(() => {
    if (!codeSent) return;
    codeInput.current?.focus();
  }, [codeSent]);

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = window.setTimeout(() => setResendIn((seconds) => seconds - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resendIn]);

  useEffect(() => {
    const auth = supabase().auth;
    auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const address = session?.user.email;
    if (!address) {
      setPlan(null);
      setProvider(null);
      return;
    }
    let cancelled = false;
    const userId = session.user.id;
    supabase()
      .from("profiles")
      .select("subscription_status,current_period_end,payment_provider")
      .eq("id", userId)
      .maybeSingle()
      .then(async ({ data, error: profileError }) => {
        if (cancelled) return;
        if (!profileError && data) {
          setPlan(hasProAccess(data.subscription_status, data.current_period_end) ? "Pro" : "Free");
          setProvider(data.payment_provider ?? null);
          return;
        }
        const fallback = await supabase().from("subscriptions").select("status").eq("email", address).limit(1);
        if (cancelled) return;
        const status = fallback.data?.[0]?.status;
        setPlan(status === "active" || status === "trialing" ? "Pro" : "Free");
      });
    syncGrowth(userId).then((result) => {
      if (!cancelled && result) setInvite(result);
    });
    void syncProfileName(session);
    return () => {
      cancelled = true;
    };
  }, [session]);

  async function openPortal() {
    if (!session) return;
    setPortalBusy(true);
    setMessage(null);
    const response = await fetch("/api/billing-portal/", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${session.access_token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ locale: navigator.language }),
    });
    const payload = (await response.json().catch(() => null)) as { url?: string; error?: string } | null;
    if (!response.ok || !payload?.url) {
      setPortalBusy(false);
      setError(true);
      setMessage(payload?.error ?? "Billing portal is not available yet.");
      return;
    }
    window.location.href = payload.url;
  }

  function redirectTo() {
    return `${window.location.origin}/account/`;
  }

  async function sendCode(event?: FormEvent) {
    event?.preventDefault();
    const address = email.trim();
    if (!address.includes("@")) {
      setError(true);
      setMessage("Enter the email address you want to use.");
      return;
    }
    setBusy(true);
    setMessage(null);
    const { error: otpError } = await supabase().auth.signInWithOtp({
      email: address,
      options: { shouldCreateUser: true },
    });
    setBusy(false);
    if (otpError) {
      setError(true);
      setMessage(otpError.message);
      return;
    }
    setCode("");
    triedCode.current = "";
    setCodeSent(true);
    setResendIn(30);
    setError(false);
    setMessage(`We sent a 6-digit code to ${address}.`);
  }

  function onCodeInput(raw: string) {
    const digits = raw.replace(/\D/g, "").slice(0, 6);
    setCode(digits);
    if (error) {
      setError(false);
      setMessage(null);
    }
    if (digits.length === 6) void verifyCode(undefined, digits);
  }

  async function verifyCode(event?: FormEvent, tokenOverride?: string) {
    event?.preventDefault();
    const token = (tokenOverride ?? code).trim();
    if (!/^\d{6}$/.test(token)) {
      setError(true);
      setMessage("Enter all 6 digits from the email.");
      return;
    }
    if (busy) return;
    if (!event && triedCode.current === token) return;
    triedCode.current = token;
    setBusy(true);
    setMessage(null);
    const { data, error: verifyError } = await supabase().auth.verifyOtp({
      email: email.trim(),
      token,
      type: "email",
    });
    setBusy(false);
    if (verifyError) {
      setError(true);
      setMessage(verifyError.message);
      codeInput.current?.focus();
      return;
    }
    const created = data.user?.created_at ? Date.parse(data.user.created_at) : 0;
    trackEvent(Date.now() - created < 2 * 60 * 1000 ? "sign_up" : "login", { method: "email" });
  }

  async function oauth(provider: "google" | "apple") {
    setBusy(true);
    setMessage(null);
    trackEvent("oauth_login_start", { method: provider });
    const { error: oauthError } = await supabase().auth.signInWithOAuth({
      provider,
      options: { redirectTo: redirectTo() },
    });
    if (oauthError) {
      setBusy(false);
      setError(true);
      setMessage(oauthError.message);
    }
  }

  if (session?.user.email) {
    return (
      <div className="mx-auto max-w-md rounded-3xl bg-white p-8 shadow-sm ring-1 ring-soil-100">
        <p className="text-sm text-soil-900/70">Signed in</p>
        <p className="mt-1 text-lg font-semibold">{session.user.email}</p>
        <p className="mt-4 text-sm">
          Plan: <span className="font-semibold">{plan ?? "Checking…"}</span>
        </p>
        {winback ? (
          <a
            href={`/pricing/?winback=${winback}`}
            className="mt-4 block rounded-full bg-sun-400 px-5 py-2 text-center text-sm font-semibold text-soil-900"
          >
            Claim Annual Pro for $39.99
          </a>
        ) : null}
        {invite?.code ? (
          <p className="mt-4 text-sm text-soil-900/80">
            Friend invite: https://cropplot.com/?ref={invite.code}
            <span className="mt-1 block text-soil-900/60">
              {invite.invited} friends joined. This is your personal invite, not an affiliate link.
            </span>
          </p>
        ) : null}
        {provider === "apple" || provider === "google" ? (
          <p className="mt-4 text-sm text-soil-900/70">
            This Pro plan is billed by {provider === "apple" ? "the App Store" : "Google Play"}. Manage it in that store.
          </p>
        ) : (
          <button
            type="button"
            disabled={portalBusy}
            className="mt-6 rounded-full bg-leaf-600 px-5 py-2 text-sm font-semibold text-white hover:bg-leaf-700 disabled:opacity-60"
            onClick={() => void openPortal()}
          >
            {portalBusy ? "Opening billing…" : "Manage billing"}
          </button>
        )}
        {message ? <p className={`mt-3 text-sm ${error ? "text-red-700" : "text-leaf-700"}`}>{message}</p> : null}
        <button
          type="button"
          className="mt-4 rounded-full bg-soil-900 px-5 py-2 text-sm font-semibold text-white"
          onClick={() => supabase().auth.signOut()}
        >
          Sign out
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={codeSent ? (event) => void verifyCode(event) : sendCode}
      className="mx-auto flex max-w-md flex-col gap-3 rounded-3xl bg-white p-8 shadow-sm ring-1 ring-soil-100"
    >
      <div>
        <h2 className="font-display text-3xl font-semibold text-leaf-900">Sign in</h2>
        <p className="mt-2 text-sm leading-6 text-soil-900/70">
          Google, Apple, or a 6-digit code from CropPlot. A new email gets an account when you enter the code.
        </p>
      </div>
      <button
        type="button"
        disabled={busy}
        onClick={() => oauth("google")}
        className="mt-2 rounded-full border border-soil-100 px-5 py-3 text-sm font-semibold hover:bg-soil-50 disabled:opacity-60"
      >
        Continue with Google
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => oauth("apple")}
        className="rounded-full bg-soil-900 px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
      >
        Continue with Apple
      </button>
      <p className="py-1 text-center text-sm text-soil-900/50">or email</p>
      {codeSent ? (
        <p className="text-sm text-soil-900/80">
          Code sent to <span className="font-semibold">{email.trim()}</span>
        </p>
      ) : (
        <label className="block text-sm font-medium" htmlFor="email">
          Email
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-1 w-full rounded-xl border border-soil-100 px-3 py-2 font-normal"
          />
        </label>
      )}
      {codeSent ? (
        <div>
          <label className="text-sm font-medium" htmlFor="code">
            6-digit code
          </label>
          <div className="relative mt-2" onClick={() => codeInput.current?.focus()}>
            <div className="flex gap-2" aria-hidden="true">
              {Array.from({ length: 6 }, (_, index) => {
                const digit = code[index] ?? "";
                const active = index === Math.min(code.length, 5);
                return (
                  <div
                    key={index}
                    className={`flex h-14 flex-1 items-center justify-center rounded-xl border bg-soil-50 text-2xl font-semibold ${
                      error ? "border-red-400" : active ? "border-leaf-600 ring-2 ring-leaf-100" : "border-soil-100"
                    }`}
                  >
                    {digit}
                  </div>
                );
              })}
            </div>
            <input
              ref={codeInput}
              id="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              aria-label="6-digit code"
              maxLength={6}
              value={code}
              onChange={(event) => onCodeInput(event.target.value)}
              className="sr-only"
            />
          </div>
          <p className="mt-2 text-xs text-soil-900/55">Six digits. It fills in as soon as the last one is entered.</p>
        </div>
      ) : null}
      {message ? (
        <p className={error ? "text-sm text-red-700" : "text-sm text-leaf-700"}>{message}</p>
      ) : null}
      <button
        type="submit"
        disabled={busy}
        className="mt-2 rounded-full bg-leaf-600 px-5 py-3 text-sm font-semibold text-white hover:bg-leaf-700 disabled:opacity-60"
      >
        {busy ? "Please wait…" : codeSent ? "Sign in" : "Email me a code"}
      </button>
      {codeSent ? (
        <div className="flex justify-between text-sm font-medium text-leaf-700">
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setCodeSent(false);
              setCode("");
              triedCode.current = "";
              setMessage(null);
              setError(false);
            }}
          >
            Use a different email
          </button>
          <button type="button" disabled={busy || resendIn > 0} onClick={() => void sendCode()}>
            {resendIn > 0 ? `Resend in ${resendIn}s` : "Resend code"}
          </button>
        </div>
      ) : null}
    </form>
  );
}
