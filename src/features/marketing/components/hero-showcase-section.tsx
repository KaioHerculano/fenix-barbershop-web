"use client";

import { ArrowRight, Check } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { HaircutStageFallback } from "@/features/marketing/components/haircut-stage-fallback";
import { MagneticButton, MaskedReveal } from "@/features/marketing/motion";
import { HAIRCUT_STYLES, type HaircutStyle } from "@/shared/config/haircuts";
import { ICON_STROKE_WIDTH } from "@/shared/ui/icon";

const INITIAL_STYLE: HaircutStyle = HAIRCUT_STYLES[0] as HaircutStyle;

const HaircutStage3D = dynamic(
  () =>
    import("@/features/marketing/components/haircut-stage-3d").then(
      (mod) => mod.HaircutStage3D,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[340px] w-full max-w-[420px] items-center justify-center sm:h-[420px] lg:h-[470px]">
        <HaircutStageFallback activeStyle={INITIAL_STYLE} />
      </div>
    ),
  },
);

export function HeroShowcaseSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedSlot, setSelectedSlot] = useState<string>(
    INITIAL_STYLE.slots[1] ?? "15:15",
  );
  const [confirmedStyleId, setConfirmedStyleId] = useState<string | null>(null);

  const activeStyle = HAIRCUT_STYLES[activeIndex] ?? INITIAL_STYLE;

  const stepStyle = useCallback((delta: number) => {
    setConfirmedStyleId(null);
    setActiveIndex((prev) => {
      const nextIdx =
        (prev + delta + HAIRCUT_STYLES.length) % HAIRCUT_STYLES.length;
      const nextStyle = HAIRCUT_STYLES[nextIdx] ?? INITIAL_STYLE;
      setSelectedSlot(nextStyle.slots[0] ?? "14:00");
      return nextIdx;
    });
  }, []);

  const handlePrev = useCallback(() => stepStyle(-1), [stepStyle]);
  const handleNext = useCallback(() => stepStyle(1), [stepStyle]);

  return (
    <section
      id="vitrine"
      aria-labelledby="hero-heading"
      className="border-border border-b py-14 lg:py-24"
    >
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-6 lg:grid-cols-12 lg:gap-8 lg:px-10">
        <div className="lg:col-span-4">
          <p className="text-primary mb-5 font-mono text-xs tracking-widest uppercase">
            01 / Plataforma Multi-Tenant
          </p>
          <h1
            id="hero-heading"
            className="font-display text-foreground text-4xl leading-[0.95] font-bold tracking-tight sm:text-5xl xl:text-[3.35rem]"
          >
            <MaskedReveal as="span" delay={0.05}>
              PRECISÃO DE
            </MaskedReveal>
            <MaskedReveal as="span" delay={0.14}>
              NAVALHA NA
            </MaskedReveal>
            <MaskedReveal as="span" delay={0.23}>
              AGENDA DA SUA
            </MaskedReveal>
            <MaskedReveal as="span" delay={0.32} className="text-primary">
              BARBEARIA.
            </MaskedReveal>
          </h1>

          <MaskedReveal delay={0.4} className="mt-6">
            <p className="text-muted-foreground max-w-md text-base leading-relaxed">
              Link exclusivo para seus clientes, pagamento via Pix sem atrito e
              fidelidade automática em cada corte.
            </p>
          </MaskedReveal>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <MagneticButton href="/register/owner">
              <span>Começar Agora</span>
              <ArrowRight className="size-4" strokeWidth={ICON_STROKE_WIDTH} />
            </MagneticButton>
            <span className="text-muted-foreground font-mono text-xs">
              Sem taxa de setup
            </span>
          </div>
        </div>

        <div className="lg:col-span-4">
          <HaircutStage3D
            activeStyle={activeStyle}
            onPrev={handlePrev}
            onNext={handleNext}
          />
        </div>

        <div className="border-border bg-surface border p-6 sm:p-7 lg:col-span-4">
          <div className="border-border mb-5 flex items-center justify-between border-b pb-4">
            <div>
              <p className="text-primary font-mono text-[11px] tracking-widest uppercase">
                Simulação ao Vivo
              </p>
              <h2 className="font-display text-foreground mt-1 text-lg font-bold">
                Serviço Selecionado
              </h2>
            </div>
            <span className="border-border bg-background text-success border px-2.5 py-1 font-mono text-[11px]">
              ONLINE
            </span>
          </div>

          <div className="border-border bg-background mb-5 border p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-muted-foreground font-mono text-[11px] tracking-wider uppercase">
                  {activeStyle.categoria}
                </span>
                <h3 className="font-display text-foreground mt-1 text-xl font-bold">
                  {activeStyle.nome}
                </h3>
              </div>
              <div className="text-right">
                <span className="text-primary font-mono text-base font-semibold">
                  {activeStyle.preco}
                </span>
                <p className="text-muted-foreground mt-0.5 font-mono text-xs">
                  {activeStyle.duracao}
                </p>
              </div>
            </div>
          </div>

          <div className="mb-5">
            <span className="text-muted-foreground mb-2 block font-mono text-[11px] tracking-wider uppercase">
              Selecionar Horário · {activeStyle.barber}
            </span>
            <div className="grid grid-cols-2 gap-2">
              {activeStyle.slots.map((slot) => {
                const isSelected = slot === selectedSlot;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => {
                      setSelectedSlot(slot);
                      setConfirmedStyleId(null);
                    }}
                    className={
                      isSelected
                        ? "border-primary bg-primary text-primary-foreground min-h-11 border font-mono text-xs font-semibold transition-colors"
                        : "border-border bg-background text-foreground hover:border-primary/60 min-h-11 border font-mono text-xs transition-colors"
                    }
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          </div>

          <MagneticButton
            onClick={() => setConfirmedStyleId(activeStyle.id)}
            className="w-full justify-center"
          >
            <span>Testar Agendamento</span>
            <ArrowRight className="size-4" strokeWidth={ICON_STROKE_WIDTH} />
          </MagneticButton>

          {confirmedStyleId === activeStyle.id ? (
            <div
              role="status"
              className="border-success/50 bg-success/10 text-foreground mt-3 flex items-start gap-2 border px-3.5 py-2.5 text-xs"
            >
              <Check
                className="text-success mt-0.5 size-4 shrink-0"
                strokeWidth={ICON_STROKE_WIDTH}
              />
              <span>
                Horário <strong className="font-mono">{selectedSlot}</strong>{" "}
                reservado para <strong>{activeStyle.nome}</strong> (
                {activeStyle.preco}).
              </span>
            </div>
          ) : (
            <p className="text-muted-foreground mt-3 text-center font-mono text-[11px]">
              Simulação interativa · Troque o corte para atualizar
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
