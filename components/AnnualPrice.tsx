"use client";

import { agentOfferActive } from "@/lib/growth";
import { readStoredWinback } from "@/lib/winback";
import { useEffect, useState } from "react";

export function AnnualPrice({ highlighted }: { highlighted?: boolean }) {
  const [offer, setOffer] = useState<"full" | "agent" | "winback">("full");

  useEffect(() => {
    if (readStoredWinback()) setOffer("winback");
    else if (agentOfferActive()) setOffer("agent");
  }, []);

  const price = offer === "winback" ? "$39.99" : offer === "agent" ? "$44.99" : "$49.99";
  const muted = highlighted ? "text-leaf-100" : "text-soil-900/60";

  return (
    <p className="mt-6 flex items-baseline gap-2">
      <span className="font-display text-5xl font-semibold">{price}</span>
      {offer !== "full" ? <span className={`text-lg line-through ${muted}`}>$49.99</span> : null}
      <span className={muted}>{offer === "winback" ? "20% off, per year" : offer === "agent" ? "10% off, per year" : "per year"}</span>
    </p>
  );
}
