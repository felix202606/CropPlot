"use client";

import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { usePathname } from "next/navigation";

// The marketing header and footer are hidden inside the /admin dashboard, which
// renders its own sidebar shell.
export function SiteHeader() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;
  return <Header />;
}

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;
  return <Footer />;
}
