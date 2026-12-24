"use client";

import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { GlbStage3D } from "@/features/marketing/components/glb-stage-3d";
import { gsap, isReducedMotionPreferred } from "@/features/marketing/motion";
import type { HaircutStyle } from "@/shared/config/haircuts";
import { cn } from "@/shared/lib/cn";
import { ICON_STROKE_WIDTH } from "@/shared/ui/icon";

const SWIPE_THRESHOLD_PX = 40;

interface HaircutStage3DProps {
  readonly activeStyle: HaircutStyle;
  readonly onPrev: () => void;
  readonly onNext: () => void;
}

export function HaircutStage3D({
  activeStyle,
  onPrev,
  onNext,
}: HaircutStage3DProps) {
  const [isZoomed, setIsZoomed] = useState(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const stageShellRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLButtonElement | null>(null);
  const hudRef = useRef<HTMLDivElement | null>(null);
  const originRectRef = useRef<DOMRect | null>(null);

  const openZoom = useCallback(() => {
    originRectRef.current =
      stageShellRef.current?.getBoundingClientRect() ?? null;
    setIsZoomed(true);
  }, []);

  const closeZoom = useCallback(() => {
    if (isReducedMotionPreferred()) {
      setIsZoomed(false);
      return;
    }

    const targets = [backdropRef.current, hudRef.current].filter(Boolean);
    if (targets.length > 0) {
      gsap.to(targets, {
        opacity: 0,
        duration: 0.22,
        ease: "power2.in",
      });
    }

    if (stageShellRef.current) {
      gsap.to(stageShellRef.current, {
        scale: 0.94,
        opacity: 0.75,
        duration: 0.24,
        ease: "power2.in",
        onComplete: () => setIsZoomed(false),
      });
      return;
    }

    setIsZoomed(false);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowLeft") onPrev();
      if (e.key === "ArrowRight") onNext();
      if (e.key === "Escape" && isZoomed) closeZoom();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onPrev, onNext, isZoomed, closeZoom]);

  useEffect(() => {
    if (!isZoomed) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isZoomed]);

  useLayoutEffect(() => {
    if (!isZoomed || isReducedMotionPreferred()) return;

    const ctx = gsap.context(() => {
      if (backdropRef.current) {
        gsap.fromTo(
          backdropRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.4, ease: "power3.out" },
        );
      }

      if (stageShellRef.current) {
        const origin = originRectRef.current;
        const target = stageShellRef.current.getBoundingClientRect();
        if (origin && target.width > 0 && target.height > 0) {
          const dx =
            origin.left + origin.width / 2 - (target.left + target.width / 2);
          const dy =
            origin.top + origin.height / 2 - (target.top + target.height / 2);
          const scaleFrom = Math.min(
            Math.max(origin.width / target.width, 0.35),
            0.9,
          );

          gsap.fromTo(
            stageShellRef.current,
            { x: dx, y: dy, scale: scaleFrom, opacity: 0.85 },
            {
              x: 0,
              y: 0,
              scale: 1,
              opacity: 1,
              duration: 0.58,
              ease: "expo.out",
              clearProps: "transform",
            },
          );
        } else {
          gsap.fromTo(
            stageShellRef.current,
            { scale: 0.9, opacity: 0.85 },
            {
              scale: 1,
              opacity: 1,
              duration: 0.5,
              ease: "expo.out",
              clearProps: "transform",
            },
          );
        }
      }

      if (hudRef.current) {
        gsap.fromTo(
          hudRef.current,
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.38,
            delay: 0.16,
            ease: "power3.out",
            clearProps: "transform",
          },
        );
      }
    });

    return () => ctx.revert();
  }, [isZoomed]);

  const onTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (isZoomed) return;
    const t = e.touches[0];
    if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const onTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (isZoomed) return;
    const start = touchStartRef.current;
    const t = e.changedTouches[0];
    touchStartRef.current = null;
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    if (
      Math.abs(dx) >= SWIPE_THRESHOLD_PX &&
      Math.abs(dx) > Math.abs(t.clientY - start.y)
    ) {
      if (dx < 0) onNext();
      else onPrev();
    }
  };

  return (
    <div
      className="relative flex flex-col items-center justify-center select-none"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      style={{ touchAction: "pan-y" }}
    >
      {/* Spacer mantém a coluna do Hero estável enquanto o palco expande */}
      {isZoomed ? (
        <div
          aria-hidden="true"
          className="h-[360px] w-full max-w-[380px] sm:h-[430px] lg:h-[480px]"
        />
      ) : null}

      {isZoomed ? (
        <button
          ref={backdropRef}
          type="button"
          onClick={closeZoom}
          aria-label="Fechar fundo da visualização 3D"
          className="fixed inset-0 z-40 bg-[#0E0E10]/85 backdrop-blur-xl"
        />
      ) : null}

      <div
        ref={stageShellRef}
        className={cn(
          isZoomed
            ? "pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-10"
            : "relative w-full max-w-[380px]",
        )}
      >
        <div
          className={cn(
            "pointer-events-auto relative w-full",
            isZoomed ? "max-w-[920px]" : "",
          )}
        >
          <GlbStage3D
            modelSrc={activeStyle.modelSrc}
            fallbackImageSrc={activeStyle.imageSrc}
            fallbackAlt={`Busto escultórico com corte ${activeStyle.nome}`}
            targetSize={1.9}
            autoRotateSpeed={0.7}
            expanded={isZoomed}
            testId="haircut-studio-stage"
            className={
              isZoomed
                ? "h-[78dvh] w-full"
                : "h-[360px] sm:h-[430px] lg:h-[480px]"
            }
          />

          {!isZoomed ? (
            <button
              type="button"
              onClick={openZoom}
              aria-label="Ampliar modelo 3D em tela cheia"
              className="border-border bg-surface/80 text-foreground hover:border-primary hover:text-primary absolute top-2 right-2 z-20 inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-mono text-[11px] tracking-wider uppercase transition-colors"
            >
              <Maximize2 className="size-3.5" strokeWidth={ICON_STROKE_WIDTH} />
              <span>Zoom</span>
            </button>
          ) : null}
        </div>
      </div>

      {isZoomed ? (
        <div
          ref={hudRef}
          role="dialog"
          aria-modal="true"
          aria-label={`Inspeção 3D de ${activeStyle.nome}`}
          className="pointer-events-none fixed inset-0 z-50 flex flex-col justify-between p-5 sm:p-8"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="pointer-events-auto">
              <p className="font-mono text-xs tracking-widest uppercase">
                <span className="text-primary">{activeStyle.code}</span>
                <span className="text-muted-foreground mx-2">/</span>
                <span className="text-foreground">{activeStyle.nome}</span>
              </p>
              <p className="text-muted-foreground mt-1 font-mono text-[11px]">
                {activeStyle.duracao} · {activeStyle.preco}
              </p>
            </div>

            <button
              type="button"
              onClick={closeZoom}
              aria-label="Fechar visualização 3D"
              className="border-border bg-surface/90 text-foreground hover:border-primary hover:text-primary pointer-events-auto inline-flex size-10 items-center justify-center rounded-md border transition-colors"
            >
              <X className="size-4" strokeWidth={ICON_STROKE_WIDTH} />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={onPrev}
              aria-label="Corte anterior"
              className="border-border bg-surface/90 text-foreground hover:border-primary hover:text-primary pointer-events-auto inline-flex size-10 items-center justify-center rounded-md border transition-colors"
            >
              <ChevronLeft className="size-4" strokeWidth={ICON_STROKE_WIDTH} />
            </button>

            <button
              type="button"
              onClick={onNext}
              aria-label="Próximo corte"
              className="border-border bg-surface/90 text-foreground hover:border-primary hover:text-primary pointer-events-auto inline-flex size-10 items-center justify-center rounded-md border transition-colors"
            >
              <ChevronRight
                className="size-4"
                strokeWidth={ICON_STROKE_WIDTH}
              />
            </button>
          </div>

          <p className="text-muted-foreground text-center font-mono text-[11px] tracking-wider uppercase">
            Arraste para girar · Scroll ou pinça para zoom · ESC para sair
          </p>
        </div>
      ) : (
        <>
          <button
            type="button"
            onClick={onPrev}
            aria-label="Corte anterior"
            className="border-border bg-surface/80 text-foreground hover:border-primary hover:text-primary absolute top-1/2 -left-2 hidden size-10 -translate-y-1/2 items-center justify-center rounded-md border transition-colors lg:inline-flex"
          >
            <ChevronLeft className="size-4" strokeWidth={ICON_STROKE_WIDTH} />
          </button>

          <button
            type="button"
            onClick={onNext}
            aria-label="Próximo corte"
            className="border-border bg-surface/80 text-foreground hover:border-primary hover:text-primary absolute top-1/2 -right-2 hidden size-10 -translate-y-1/2 items-center justify-center rounded-md border transition-colors lg:inline-flex"
          >
            <ChevronRight className="size-4" strokeWidth={ICON_STROKE_WIDTH} />
          </button>

          <p
            aria-live="polite"
            className="text-muted-foreground mt-2 text-center font-mono text-xs tracking-widest uppercase"
          >
            <span className="text-primary">{activeStyle.code}</span>
            <span className="mx-2">/</span>
            <span>{activeStyle.nome}</span>
          </p>
        </>
      )}
    </div>
  );
}
