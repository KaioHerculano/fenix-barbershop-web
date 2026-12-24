"use client";

import { useLayoutEffect, useRef, useState } from "react";
import {
  gsap,
  MaskedReveal,
  MOTION_QUERIES,
  registerGsapPlugins,
  ScrollTrigger,
} from "@/features/marketing/motion";
import { cn } from "@/shared/lib/cn";

interface ScrollyStep {
  readonly id: string;
  readonly tag: string;
  readonly title: string;
  readonly description: string;
  readonly summaryLabel: string;
  readonly highlight: string;
  readonly status: string;
}

const SCROLLY_STEPS: readonly ScrollyStep[] = [
  {
    id: "agenda",
    tag: "01 / AGENDA 24H",
    title: "Disponibilidade real sem troca de mensagens.",
    description:
      "O cliente escolhe barbeiro, serviço compatível e horário livre direto no navegador, sem depender de resposta manual no WhatsApp.",
    summaryLabel: "Agenda de Hoje · Arthur M.",
    highlight: "Horários livres: 14:00 · 15:15 · 16:30 · 17:45",
    status: "Agendamento confirmado em 38 segundos",
  },
  {
    id: "pix",
    tag: "02 / PIX NA CONFIRMAÇÃO",
    title: "Pagamento antecipado que zera faltas.",
    description:
      "QR Code gerado na confirmação com proteção contra cobrança duplicada e atualização automática de status.",
    summaryLabel: "Cobrança Pix · Mid Fade Navalhado (R$ 75,00)",
    highlight: "QR Code gerado na hora · confirmação automática",
    status: "Pagamento confirmado · horário garantido",
  },
  {
    id: "fidelidade",
    tag: "03 / FIDELIDADE AUTOMÁTICA",
    title: "Pontos acumulados a cada atendimento.",
    description:
      "Seus clientes acompanham saldo, extrato e resgatam cortes direto na plataforma sem precisar de cartão físico.",
    summaryLabel: "Cartão Digital · Cliente Lucas F.",
    highlight: "Saldo atual: 480 pts (+80 pts no último corte)",
    status: "Corte cortesia liberado para resgate",
  },
  {
    id: "equipe",
    tag: "04 / EQUIPE POR CONVITE",
    title: "Convide barbeiros por link em segundos.",
    description:
      "O proprietário emite convites com os serviços habilitados e cada barbeiro entra com sua própria conta para concluir atendimentos.",
    summaryLabel: "Convite de Barbeiro · Rafael V.",
    highlight: "Serviços vinculados: Fade, Barba e Visagismo",
    status: "Barbeiro ativo na agenda da casa",
  },
];

export function SaasScrollytelling() {
  const [activeIndex, setActiveIndex] = useState(0);
  const sectionRef = useRef<HTMLElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const stepsColRef = useRef<HTMLDivElement | null>(null);
  const pinTargetRef = useRef<HTMLDivElement | null>(null);
  const stepRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const grid = gridRef.current;
    const stepsCol = stepsColRef.current;
    const pinTarget = pinTargetRef.current;
    if (!section || !grid || !stepsCol || !pinTarget) return;

    registerGsapPlugins();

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
            return;
          }

          ScrollTrigger.create({
            trigger: grid,
            start: "top 112px",
            end: () =>
              `+=${Math.max(0, stepsCol.offsetHeight - pinTarget.offsetHeight)}`,
            pin: pinTarget,
            pinSpacing: false,
            invalidateOnRefresh: true,
          });

          stepRefs.current.forEach((el, index) => {
            if (!el) return;
            ScrollTrigger.create({
              trigger: el,
              start: "top center",
              end: "bottom center",
              onEnter: () => setActiveIndex(index),
              onEnterBack: () => setActiveIndex(index),
            });
          });
        },
      );
    }, sectionRef);

    return () => {
      ctx.revert();
    };
  }, []);

  const currentStep = SCROLLY_STEPS[activeIndex] ?? SCROLLY_STEPS[0]!;

  return (
    <section
      id="operacao"
      ref={sectionRef}
      aria-labelledby="scrolly-heading"
      className="border-border border-b py-24 lg:py-36"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="mb-14 max-w-2xl">
          <p className="text-primary font-mono text-xs tracking-widest uppercase">
            02 / Fluxo Operacional
          </p>
          <MaskedReveal triggerOnScroll className="mt-3">
            <h2
              id="scrolly-heading"
              className="font-display text-foreground text-3xl leading-[1.02] font-bold tracking-tight sm:text-5xl"
            >
              Menos WhatsApp. Mais cadeiras ocupadas.
            </h2>
          </MaskedReveal>
        </div>

        <div
          ref={gridRef}
          className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12"
        >
          <div ref={stepsColRef} className="space-y-4 lg:col-span-6">
            {SCROLLY_STEPS.map((step, index) => {
              const isActive = index === activeIndex;
              return (
                <button
                  key={step.id}
                  ref={(el) => {
                    stepRefs.current[index] = el;
                  }}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-pressed={isActive}
                  className={cn(
                    "w-full rounded-xl border p-6 text-left transition-colors",
                    isActive
                      ? "border-primary bg-surface"
                      : "border-border bg-background hover:bg-surface/60",
                  )}
                >
                  <span
                    className={cn(
                      "font-mono text-xs",
                      isActive ? "text-primary" : "text-muted-foreground",
                    )}
                  >
                    {step.tag}
                  </span>
                  <h3 className="font-display text-foreground mt-2 text-xl font-bold">
                    {step.title}
                  </h3>
                  <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                    {step.description}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-6">
            <div
              ref={pinTargetRef}
              className="border-border bg-surface rounded-xl border p-6 sm:p-8"
            >
              <div className="border-border mb-6 flex items-center justify-between border-b pb-4">
                <span className="text-primary font-mono text-xs tracking-widest uppercase">
                  {currentStep.tag}
                </span>
                <span className="text-muted-foreground font-mono text-xs">
                  fenix.app/sua-barbearia
                </span>
              </div>

              <h3 className="font-display text-foreground text-2xl font-bold">
                {currentStep.title}
              </h3>
              <p className="text-muted-foreground mt-2 mb-6 text-sm leading-relaxed">
                {currentStep.description}
              </p>

              <div
                aria-live="polite"
                className="border-border bg-background space-y-3 rounded-lg border p-5 font-mono text-xs"
              >
                <p className="text-primary">{currentStep.summaryLabel}</p>
                <p className="text-foreground">{currentStep.highlight}</p>
                <p className="text-success font-semibold">
                  {currentStep.status}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
