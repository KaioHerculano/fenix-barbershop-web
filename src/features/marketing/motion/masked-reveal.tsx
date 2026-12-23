"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import {
  gsap,
  MOTION_QUERIES,
  registerGsapPlugins,
} from "@/features/marketing/motion/gsap";
import { cn } from "@/shared/lib/cn";

interface MaskedRevealProps {
  readonly children: ReactNode;
  readonly delay?: number;
  readonly triggerOnScroll?: boolean;
  readonly as?: "div" | "span";
  readonly className?: string;
}

export function MaskedReveal({
  children,
  delay = 0,
  triggerOnScroll = false,
  as = "div",
  className,
}: MaskedRevealProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const container = containerRef.current;
    const inner = innerRef.current;
    if (!container || !inner) {
      return;
    }

    registerGsapPlugins();

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: MOTION_QUERIES.desktop,
          isMobile: MOTION_QUERIES.mobile,
          reduceMotion: MOTION_QUERIES.reducedMotion,
        },
        (context) => {
          const conditions = context.conditions;
          if (conditions?.reduceMotion) {
            gsap.set(inner, { opacity: 1, yPercent: 0 });
            return;
          }

          const startY = conditions?.isDesktop ? 100 : 16;
          const duration = conditions?.isDesktop ? 0.9 : 0.65;
          const ease = conditions?.isDesktop ? "power4.out" : "power3.out";

          gsap.fromTo(
            inner,
            { yPercent: startY, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              duration,
              delay,
              ease,
              clearProps: "transform",
              ...(triggerOnScroll
                ? {
                    scrollTrigger: {
                      trigger: container,
                      start: "top 88%",
                      once: true,
                    },
                  }
                : {}),
            },
          );
        },
      );
    }, containerRef);

    return () => {
      ctx.revert();
    };
  }, [delay, triggerOnScroll]);

  const Wrapper = as;

  return (
    <Wrapper
      ref={containerRef as never}
      className={cn("overflow-hidden", as === "span" && "block", className)}
    >
      <Wrapper
        ref={innerRef as never}
        className={cn("will-change-transform", as === "span" && "block")}
      >
        {children}
      </Wrapper>
    </Wrapper>
  );
}
