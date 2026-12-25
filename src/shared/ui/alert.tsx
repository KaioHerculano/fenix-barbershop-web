import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/shared/lib/cn";

export const alertVariants = cva(
  "relative w-full rounded-lg border px-4 py-3 text-sm leading-relaxed",
  {
    variants: {
      variant: {
        default: "border-border bg-surface text-foreground",
        destructive: "border-destructive/50 bg-destructive/10 text-foreground",
        success: "border-success/50 bg-success/10 text-foreground",
        warning: "border-primary/50 bg-primary/10 text-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface AlertProps
  extends ComponentPropsWithoutRef<"div">, VariantProps<typeof alertVariants> {}

export function Alert({
  className,
  variant,
  role = "status",
  ...props
}: AlertProps) {
  return (
    <div
      role={role}
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  );
}
