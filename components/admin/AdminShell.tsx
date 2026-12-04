"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { browserSupabase } from "@/lib/supabase-browser";
import type { Session } from "@supabase/supabase-js";
import {
  BadgeDollarSign,
  Image as ImageIcon,
  Images,
  LayoutDashboard,
  Leaf,
  LogOut,
  Megaphone,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";

const NAV = [
  { href: "/admin/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/users/", label: "Users & Credits", icon: Users },
  { href: "/admin/subscriptions/", label: "Subscriptions", icon: Wallet },
  { href: "/admin/affiliates/", label: "Affiliates", icon: BadgeDollarSign },
  { href: "/admin/messaging/", label: "Push & Email", icon: Megaphone },
  { href: "/admin/in-app-modals/", label: "In-App Modals", icon: ImageIcon },
  { href: "/admin/home-banners/", label: "Home banners", icon: Images },
  { href: "/admin/toolkit/", label: "Organic toolkit", icon: Leaf },
  { href: "/admin/ai-logs/", label: "AI & OMRI Logs", icon: Sparkles },
] as const;

export function AdminShell({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [role, setRole] = useState<{ id: string; admin: boolean } | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const auth = browserSupabase().auth;
    auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthReady(true);
    });
    const { data } = auth.onAuthStateChange((_event, next) => {
      setSession(next);
      setAuthReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const userId = session?.user.id;
    if (!authReady || !userId) return;
    let active = true;
    void (async () => {
      const { data } = await browserSupabase()
        .from("profiles")
        .select("role")
        .eq("id", userId)
        .maybeSingle();
      if (!active) return;
      setRole({ id: userId, admin: data?.role === "admin" });
    })();
    return () => {
      active = false;
    };
  }, [authReady, session]);

  const userId = session?.user.id;
  const roleReady = !userId || role?.id === userId;

  if (!authReady || !roleReady) {
    return <p className="py-24 text-center text-soil-900/60">Loading…</p>;
  }

  if (!session) return <AdminSignIn />;

  if (!role?.admin) return <NotAdmin email={session.user.email ?? ""} />;

  return (
    <div className="mx-auto flex min-h-[calc(100vh-0px)] w-full max-w-7xl gap-6 px-4 py-6">
      <aside className="sticky top-6 hidden h-[calc(100vh-3rem)] w-56 shrink-0 flex-col self-start md:flex">
        <div className="mb-6 px-3 font-display text-2xl font-semibold text-leaf-900">CropPlot</div>
        <nav className="flex flex-1 flex-col gap-1">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== "/admin/" && pathname?.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${
                  active ? "bg-leaf-600 text-white" : "text-soil-900/80 hover:bg-soil-100"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            );
          })}
        </nav>
        <button
          type="button"
          onClick={() => browserSupabase().auth.signOut()}
          className="mt-4 flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-soil-900/70 hover:bg-soil-100"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </aside>

      <main className="min-w-0 flex-1">
        <MobileNav pathname={pathname} />
        {children}
      </main>
    </div>
  );
}

function MobileNav({ pathname }: { pathname: string | null }) {
  return (
    <div className="mb-6 flex gap-2 overflow-x-auto md:hidden">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || (href !== "/admin/" && pathname?.startsWith(href));
        return (
          <Link
            key={href}
            href={href}
            className={`flex shrink-0 items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
              active ? "bg-leaf-600 text-white" : "bg-white text-soil-900/80 ring-1 ring-soil-100"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </Link>
        );
      })}
    </div>
  );
}

function AdminSignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage(null);
    const { error } = await browserSupabase().auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setBusy(false);
    if (error) setMessage(error.message);
  }

  async function google() {
    await browserSupabase().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/admin/` },
    });
  }

  return (
    <div className="mx-auto max-w-sm px-5 py-20">
      <h1 className="mb-6 text-center font-display text-3xl font-semibold text-leaf-900">
        CropPlot Admin
      </h1>
      <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-soil-100 bg-white p-6">
        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </div>
        <Button type="submit" className="w-full" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
        </Button>
        <Button type="button" variant="secondary" className="w-full" onClick={google}>
          Continue with Google
        </Button>
        {message ? <p className="text-sm text-red-600">{message}</p> : null}
      </form>
    </div>
  );
}

function NotAdmin({ email }: { email: string }) {
  const router = useRouter();
  useEffect(() => {
    const timer = setTimeout(() => {
      router.push("/");
    }, 2500);
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div className="px-5 py-24 text-center text-soil-900/70">
      <p>{email} is not an admin. Redirecting…</p>
      <button
        className="mt-4 text-sm text-leaf-700 underline"
        onClick={() => browserSupabase().auth.signOut()}
      >
        Sign out
      </button>
    </div>
  );
}
