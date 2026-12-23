"use client";

import Link from "next/link";
import {
  useEffect,
  useRef,
  type ButtonHTMLAttributes,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { gsap, MOTION_QUERIES } from "@/features/marketing/motion/gsap";
import { cn } from "@/shared/lib/cn";

const MAX_MAGNETIC_OFFSET = 8;

interface BaseMagneticProps {
  readonly children: ReactNode;
  readonly variant?: "primary" | "secondary";
  readonly className?: string;
}

type MagneticButtonProps = BaseMagneticProps &
  (
    | ({ readonly href: string } & Omit<
        ComponentPropsWithoutRef<typeof Link>,
        "className" | "children" | "href"
      >)
    | ({ readonly href?: undefined } & Omit<
        ButtonHTMLAttributes<HTMLButtonElement>,
        "className" | "children"
      >)
  );

export function MagneticButton({
  children,
  variant = "primary",
  className,
  ...rest
}: MagneticButtonProps) {
  const elementRef = useRef<HTMLButtonElement | HTMLAnchorElement | null>(null);
  const quickXRef = useRef<((value: number) => void) | null>(null);
  const quickYRef = useRef<((value: number) => void) | null>(null);

  useEffect(() => {
    const el = elementRef.current;
    if (!el) {
      return;
    }

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: MOTION_QUERIES.desktop,
          reduceMotion: MOTION_QUERIES.reducedMotion,
        },
        (context) => {
          const conditions = context.conditions;
          if (!conditions?.isDesktop || conditions.reduceMotion) {
            quickXRef.current = null;
            quickYRef.current = null;
            return;
          }

          quickXRef.current = gsap.quickTo(el, "x", {
            duration: 0.35,
            ease: "power3.out",
          });
          quickYRef.current = gsap.quickTo(el, "y", {
            duration: 0.35,
            ease: "power3.out",
          });
        },
      );
    }, elementRef);

    return () => {
      quickXRef.current = null;
      quickYRef.current = null;
      ctx.revert();
    };
  }, []);

  const handlePointerMove = (
    event: React.PointerEvent<HTMLButtonElement | HTMLAnchorElement>,
  ) => {
    if (
      event.pointerType === "touch" ||
      !quickXRef.current ||
      !quickYRef.current
    ) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      return;
    }

    const relX = (event.clientX - rect.left) / rect.width - 0.5;
    const relY = (event.clientY - rect.top) / rect.height - 0.5;

    quickXRef.current(relX * MAX_MAGNETIC_OFFSET * 2);
    quickYRef.current(relY * MAX_MAGNETIC_OFFSET * 2);
  };

  const handlePointerLeave = () => {
    quickXRef.current?.(0);
    quickYRef.current?.(0);
  };

  const baseClassName = cn(
    "group relative isolate inline-flex min-h-11 items-center justify-center gap-2 overflow-hidden px-5 py-3 font-mono text-xs font-semibold uppercase tracking-widest transition-colors will-change-transform",
    variant === "primary"
      ? "bg-primary text-primary-foreground"
      : "border border-border bg-surface text-foreground hover:border-primary/60",
    className,
  );

  const fillOverlay = (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 -z-10 transition-[clip-path] duration-300 ease-out [clip-path:inset(100%_0_0_0)] group-hover:[clip-path:inset(0%_0_0_0)]",
        variant === "primary" ? "bg-primary-hover" : "bg-surface-elevated",
      )}
    />
  );

  if ("href" in rest && rest.href !== undefined) {
    const { href, ...anchorProps } = rest;
    return (
      <Link
        ref={elementRef as React.RefObject<HTMLAnchorElement>}
        href={href}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={baseClassName}
        {...anchorProps}
      >
        {fillOverlay}
        {children}
      </Link>
    );
  }

  const buttonProps = rest as Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    "className" | "children"
  >;

  return (
    <button
      ref={elementRef as React.RefObject<HTMLButtonElement>}
      type={buttonProps.type ?? "button"}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={baseClassName}
      {...buttonProps}
    >
      {fillOverlay}
      {children}
    </button>
  );
}
