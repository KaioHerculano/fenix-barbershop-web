"use client";

import { useRef, type HTMLAttributes, type ReactNode } from "react";
import { isReducedMotionPreferred } from "@/features/marketing/motion/gsap";
import { cn } from "@/shared/lib/cn";

interface CursorGlowCardProps extends HTMLAttributes<HTMLDivElement> {
  readonly children: ReactNode;
  readonly className?: string;
}

export function CursorGlowCard({
  children,
  className,
  onPointerMove,
  ...props
}: CursorGlowCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(event);

    if (event.pointerType === "touch" || isReducedMotionPreferred()) {
      return;
    }

    const card = cardRef.current;
    if (!card) {
      return;
    }

    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mouse-x", `${event.clientX - rect.left}px`);
    card.style.setProperty("--mouse-y", `${event.clientY - rect.top}px`);
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      className={cn(
        "group border-border bg-surface hover:border-primary/45 relative overflow-hidden rounded-xl border transition-colors duration-200",
        className,
      )}
      {...props}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(320px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(200, 138, 75, 0.08), transparent 70%)",
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
