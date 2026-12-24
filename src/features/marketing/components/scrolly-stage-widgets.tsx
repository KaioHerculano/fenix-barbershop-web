"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { GlbStage3D } from "@/features/marketing/components/glb-stage-3d";
import { cn } from "@/shared/lib/cn";
import { ICON_STROKE_WIDTH } from "@/shared/ui/icon";

export type ScrollyStepId = "agenda" | "pix" | "fidelidade" | "equipe";

const STAGE_ASSETS: Record<
  ScrollyStepId,
  {
    readonly modelSrc: string;
    readonly fallbackSrc: string;
    readonly alt: string;
  }
> = {
  agenda: {
    modelSrc: "/models/scrollytelling/calendar.glb",
    fallbackSrc: "/images/scrollytelling/agenda.jpg",
    alt: "Calendário escultórico 3D em grafite fosco e cobre",
  },
  pix: {
    modelSrc: "/models/scrollytelling/pix.glb",
    fallbackSrc: "/images/scrollytelling/pix.jpg",
    alt: "Totem 3D de cobrança Pix com QR Code gravado em cobre metálico",
  },
  fidelidade: {
    modelSrc: "/models/scrollytelling/fidelidade.glb",
    fallbackSrc: "/images/scrollytelling/fidelidade.jpg",
    alt: "Cartão metálico 3D Fenix Club com selos de fidelidade em cobre",
  },
  equipe: {
    modelSrc: "/models/scrollytelling/equipe.glb",
    fallbackSrc: "/images/scrollytelling/equipe.jpg",
    alt: "Crachá escultórico 3D de equipe com emblema Fenix BarberShop",
  },
};

const AGENDA_SLOTS = ["14:00", "15:15", "16:30"] as const;

interface ScrollyStageWidgetsProps {
  readonly activeStepId: ScrollyStepId;
  readonly tag: string;
  readonly compact?: boolean;
}

export function ScrollyStageWidgets({
  activeStepId,
  tag,
  compact = false,
}: ScrollyStageWidgetsProps) {
  const [selectedSlot, setSelectedSlot] = useState<string>("15:15");
  const [pixPaid, setPixPaid] = useState(false);
  const [stamps, setStamps] = useState(6);
  const [copiedInvite, setCopiedInvite] = useState(false);

  const asset = STAGE_ASSETS[activeStepId];

  return (
    <div className="flex flex-col items-center justify-center select-none">
      <div
        data-testid={`widget-${activeStepId}`}
        className={cn("w-full", compact ? "max-w-[300px]" : "max-w-[420px]")}
      >
        <GlbStage3D
          modelSrc={asset.modelSrc}
          fallbackImageSrc={asset.fallbackSrc}
          fallbackAlt={asset.alt}
          targetSize={1.72}
          autoRotateSpeed={0.65}
          testId="scrolly-glb-stage"
          className={
            compact
              ? "h-[250px] sm:h-[270px]"
              : "h-[340px] sm:h-[400px] lg:h-[430px]"
          }
        />
      </div>

      <div
        className={cn(
          "flex flex-wrap items-center justify-center gap-3 text-xs",
          compact ? "mt-3" : "mt-1",
        )}
      >
        {!compact ? (
          <span className="text-primary font-mono tracking-widest uppercase">
            {tag}
          </span>
        ) : null}

        {activeStepId === "agenda" ? (
          <div className="flex items-center gap-1.5">
            {AGENDA_SLOTS.map((slot) => (
              <button
                key={slot}
                type="button"
                onClick={() => setSelectedSlot(slot)}
                className={cn(
                  "rounded-md border px-2.5 py-1 font-mono text-[11px] transition-colors",
                  slot === selectedSlot
                    ? "border-primary bg-primary text-primary-foreground font-semibold"
                    : "border-border bg-surface text-muted-foreground hover:text-foreground",
                )}
              >
                {slot}
              </button>
            ))}
          </div>
        ) : null}

        {activeStepId === "pix" ? (
          <button
            type="button"
            onClick={() => setPixPaid((prev) => !prev)}
            className={cn(
              "rounded-md border px-3 py-1 font-mono text-[11px] transition-colors",
              pixPaid
                ? "border-success/50 bg-success/10 text-success"
                : "border-border bg-surface text-foreground hover:border-primary",
            )}
          >
            {pixPaid ? "PAGO & CONFIRMADO" : "Simular pagamento Pix"}
          </button>
        ) : null}

        {activeStepId === "fidelidade" ? (
          <button
            type="button"
            onClick={() => setStamps((prev) => (prev >= 8 ? 6 : prev + 1))}
            className="border-border bg-surface text-foreground hover:border-primary rounded-md border px-3 py-1 font-mono text-[11px] transition-colors"
          >
            {stamps >= 8
              ? "8 / 8 · Corte cortesia liberado"
              : `${stamps} / 8 selos · +1 corte`}
          </button>
        ) : null}

        {activeStepId === "equipe" ? (
          <button
            type="button"
            onClick={() => setCopiedInvite((prev) => !prev)}
            className="border-border bg-surface text-foreground hover:border-primary inline-flex items-center gap-1.5 rounded-md border px-3 py-1 font-mono text-[11px] transition-colors"
          >
            {copiedInvite ? (
              <>
                <Check
                  className="text-success size-3.5"
                  strokeWidth={ICON_STROKE_WIDTH}
                />
                <span>Link de convite copiado</span>
              </>
            ) : (
              <>
                <Copy
                  className="text-primary size-3.5"
                  strokeWidth={ICON_STROKE_WIDTH}
                />
                <span>Copiar link de convite</span>
              </>
            )}
          </button>
        ) : null}
      </div>
    </div>
  );
}
