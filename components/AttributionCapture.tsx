"use client";

import { rememberVisit } from "@/lib/growth";
import { readStoredWinback } from "@/lib/winback";
import { useEffect } from "react";

export function AttributionCapture() {
  useEffect(() => {
    rememberVisit();
    readStoredWinback();
  }, []);
  return null;
}
