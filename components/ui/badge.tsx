import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

type Tone = "green" | "gray" | "amber" | "red" | "blue";

const tones: Record<Tone, string> = {
  green: "bg-leaf-100 text-leaf-700",
  gray: "bg-soil-100 text-soil-900/70",
  amber: "bg-sun-400/20 text-amber-700",
  red: "bg-red-100 text-red-700",
  blue: "bg-blue-100 text-blue-700",
};

export function Badge({
  tone = "gray",
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
