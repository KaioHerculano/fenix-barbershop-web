import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/shared/lib/cn";

export type InputProps = ComponentPropsWithoutRef<"input">;

export function Input({ className, type = "text", ...props }: InputProps) {
  return (
    <input
      type={type}
      className={cn(
        "border-border bg-background text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus-visible:outline-primary flex min-h-11 w-full rounded-md border px-3.5 py-2 text-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium focus:outline-none disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
