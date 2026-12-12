"use client";

import { readStoredWinback } from "@/lib/winback";
import { useEffect, useState } from "react";

export function WinbackOffer() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    setShow(Boolean(readStoredWinback()));
  }, []);

  if (!show) return null;

  return (
    <p className="mx-auto mb-8 max-w-xl rounded-2xl bg-sun-400/30 px-5 py-4 text-center text-sm text-soil-900">
      Exclusive web offer: Annual Pro is <span className="font-semibold">$39.99/yr</span> (20% off $49.99) for the next 7 days. Choose Annual and sign in to apply it.
    </p>
  );
}
