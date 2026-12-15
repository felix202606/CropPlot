"use client";

import { readStoredReferral, rememberVisit } from "@/lib/growth";
import { browserSupabase } from "@/lib/supabase-browser";
import { readStoredWinback } from "@/lib/winback";
import { useEffect } from "react";

export function AttributionCapture() {
  useEffect(() => {
    const code = readStoredReferral();
    rememberVisit();
    readStoredWinback();
    if (!code) return;
    void browserSupabase()
      .auth.getSession()
      .then(({ data }) => {
        if (data.session) return browserSupabase().rpc("claim_referral", { referral_code: code });
      });
  }, []);
  return null;
}
