import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/shared/lib/cn";

export function Skeleton({
  className,
  ...props
}: ComponentPropsWithoutRef<"div">) {
  return (
    <div
      aria-hidden="true"
      className={cn("bg-surface-elevated animate-pulse rounded-md", className)}
      {...props}
    />
  );
}
