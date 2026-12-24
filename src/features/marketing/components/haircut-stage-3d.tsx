"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { GlbStage3D } from "@/features/marketing/components/glb-stage-3d";
import type { HaircutStyle } from "@/shared/config/haircuts";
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
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowLeft") onPrev();
      if (e.key === "ArrowRight") onNext();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onPrev, onNext]);

  const onTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0];
    if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const onTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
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
      <GlbStage3D
        modelSrc={activeStyle.modelSrc}
        fallbackImageSrc={activeStyle.imageSrc}
        fallbackAlt={`Busto escultórico com corte ${activeStyle.nome}`}
        targetSize={1.9}
        autoRotateSpeed={0.7}
        testId="haircut-studio-stage"
        className="h-[360px] max-w-[380px] sm:h-[430px] lg:h-[480px]"
      />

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
    </div>
  );
}
