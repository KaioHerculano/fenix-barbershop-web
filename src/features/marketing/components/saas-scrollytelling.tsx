"use client";

import { useLayoutEffect, useRef, useState } from "react";
import {
  ScrollyStageWidgets,
  type ScrollyStepId,
} from "@/features/marketing/components/scrolly-stage-widgets";
import {
  gsap,
  MaskedReveal,
  MOTION_QUERIES,
  registerGsapPlugins,
  ScrollTrigger,
} from "@/features/marketing/motion";
import { cn } from "@/shared/lib/cn";

interface ScrollyStep {
  readonly id: ScrollyStepId;
  readonly tag: string;
  readonly title: string;
  readonly description: string;
}

const SCROLLY_STEPS: readonly ScrollyStep[] = [
  {
    id: "agenda",
    tag: "01 / AGENDA 24H",
    title: "Disponibilidade real sem troca de mensagens.",
    description:
      "O cliente escolhe barbeiro, serviço compatível e horário livre direto no navegador, sem depender de resposta manual no WhatsApp.",
  },
  {
    id: "pix",
    tag: "02 / PIX NA CONFIRMAÇÃO",
    title: "Pagamento antecipado que zera faltas.",
    description:
      "QR Code gerado na confirmação com proteção contra cobrança duplicada e atualização automática de status.",
  },
  {
    id: "fidelidade",
    tag: "03 / FIDELIDADE AUTOMÁTICA",
    title: "Pontos acumulados a cada atendimento.",
    description:
      "Seus clientes acompanham saldo, extrato e resgatam cortes direto na plataforma sem precisar de cartão físico.",
  },
  {
    id: "equipe",
    tag: "04 / EQUIPE POR CONVITE",
    title: "Convide barbeiros por link em segundos.",
    description:
      "O proprietário emite convites com os serviços habilitados e cada barbeiro entra com sua própria conta para concluir atendimentos.",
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
            <div ref={pinTargetRef}>
              <ScrollyStageWidgets
                activeStepId={currentStep.id}
                tag={currentStep.tag}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
