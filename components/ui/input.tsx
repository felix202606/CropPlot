import { cn } from "@/lib/utils";
import { forwardRef, type InputHTMLAttributes } from "react";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "h-10 w-full rounded-xl border border-soil-100 bg-white px-3 text-sm text-soil-900 outline-none placeholder:text-soil-900/40 focus:border-leaf-500 focus:ring-2 focus:ring-leaf-500/20",
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = "Input";
