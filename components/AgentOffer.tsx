"use client";

import { agentOfferActive } from "@/lib/growth";
import { readStoredWinback } from "@/lib/winback";
import { useEffect, useState } from "react";

export function AgentOffer() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    setShow(!readStoredWinback() && agentOfferActive());
  }, []);

  if (!show) return null;

  return (
    <p className="mx-auto mb-8 max-w-xl rounded-2xl bg-sun-400/30 px-5 py-4 text-center text-sm text-soil-900">
      Affiliate offer: Annual Pro is <span className="font-semibold">$44.99/yr</span> (10% off $49.99). Monthly stays $9.99. Choose Annual and sign in to apply it.
    </p>
  );
}
