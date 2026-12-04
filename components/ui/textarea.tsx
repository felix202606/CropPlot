import { cn } from "@/lib/utils";
import { forwardRef, type TextareaHTMLAttributes } from "react";

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        "w-full rounded-xl border border-soil-100 bg-white px-3 py-2 text-sm text-soil-900 outline-none placeholder:text-soil-900/40 focus:border-leaf-500 focus:ring-2 focus:ring-leaf-500/20",
        className,
      )}
      {...props}
    />
  ),
);
Textarea.displayName = "Textarea";
