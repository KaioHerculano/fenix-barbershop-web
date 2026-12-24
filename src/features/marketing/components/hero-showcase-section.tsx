"use client";

import { Check } from "lucide-react";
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
      <div className="flex h-[360px] w-full max-w-[380px] items-center justify-center sm:h-[430px] lg:h-[480px]">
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
      className="border-border flex items-center border-b py-12 lg:min-h-[calc(100dvh-73px)] lg:py-16"
    >
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-6 lg:grid-cols-12 lg:gap-8 lg:px-10">
        {/* Zona 1: Headline Editorial */}
        <div className="lg:col-span-4">
          <h1
            id="hero-heading"
            className="font-display text-foreground text-4xl leading-[1.02] font-bold tracking-tight sm:text-5xl xl:text-[3.1rem]"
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

          <MaskedReveal delay={0.4} className="mt-5">
            <p className="text-muted-foreground max-w-md text-sm leading-relaxed sm:text-base">
              A plataforma definitiva de agendamento e gestão inteligente para
              barbearias de alto padrão. Otimize sua operação com elegância e
              velocidade.
            </p>
          </MaskedReveal>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <a
              href="#operacao"
              className="border-border bg-surface text-foreground hover:border-primary/60 inline-flex min-h-11 items-center rounded-md border px-4 py-2.5 text-sm font-medium transition-colors"
            >
              Ver demonstração
            </a>
            <span className="text-muted-foreground text-xs">
              Sem mensalidade obrigatória · Taxa a partir de 1%
            </span>
          </div>
        </div>

        {/* Zona 2: Busto Escultórico Frameless */}
        <div className="lg:col-span-4">
          <HaircutStage3D
            activeStyle={activeStyle}
            onPrev={handlePrev}
            onNext={handleNext}
          />
        </div>

        {/* Zona 3: Painel SaaS Limpo (sem sub-caixa aninhada) */}
        <div className="border-border bg-surface rounded-xl border p-6 lg:col-span-4">
          <p className="text-muted-foreground font-mono text-[11px] tracking-widest uppercase">
            Serviço Selecionado
          </p>
          <h3 className="font-display text-foreground mt-1.5 text-xl font-bold">
            {activeStyle.nome}
          </h3>

          <div className="border-border mt-3 flex items-center justify-between gap-3 border-b pb-5">
            <span className="border-border bg-background text-muted-foreground rounded border px-2.5 py-1 font-mono text-xs">
              {activeStyle.duracao}
            </span>
            <span className="text-primary shrink-0 font-mono text-base font-semibold whitespace-nowrap">
              {activeStyle.preco}
            </span>
          </div>

          <div className="mt-5">
            <span className="text-muted-foreground mb-2.5 block font-mono text-[11px] tracking-widest uppercase">
              Selecionar Horário
            </span>
            <div className="grid grid-cols-2 gap-2.5">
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
                        ? "border-primary bg-primary text-primary-foreground min-h-10 rounded-md border font-mono text-xs font-semibold transition-colors"
                        : "border-border bg-background text-foreground hover:border-primary/60 min-h-10 rounded-md border font-mono text-xs transition-colors"
                    }
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4">
            <span className="border-border bg-background text-muted-foreground inline-flex items-center gap-2 rounded border px-2.5 py-1 text-xs">
              <span className="bg-primary size-1.5 rounded-full" />
              <span>
                Barbeiro:{" "}
                <strong className="text-foreground font-medium">
                  {activeStyle.barber}
                </strong>
              </span>
            </span>
          </div>

          <MagneticButton
            onClick={() => setConfirmedStyleId(activeStyle.id)}
            className="mt-5 w-full justify-center"
          >
            <span>Testar Agendamento</span>
          </MagneticButton>

          {confirmedStyleId === activeStyle.id ? (
            <div
              role="status"
              className="border-success/50 bg-success/10 text-foreground mt-3 flex items-start gap-2 rounded-md border px-3.5 py-2.5 text-xs"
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
            <p className="text-muted-foreground mt-3 text-center text-[11px]">
              Simulação interativa · Sem compromisso
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
