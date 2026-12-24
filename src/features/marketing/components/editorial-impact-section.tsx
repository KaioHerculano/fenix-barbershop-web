"use client";

import { QrCode, ShieldCheck } from "lucide-react";
import { useLayoutEffect, useRef } from "react";
import {
  CursorGlowCard,
  gsap,
  MaskedReveal,
  MOTION_QUERIES,
  registerGsapPlugins,
} from "@/features/marketing/motion";
import { ICON_STROKE_WIDTH } from "@/shared/ui/icon";

interface ImpactMetric {
  readonly label: string;
  readonly target: number;
  readonly prefix?: string;
  readonly suffix: string;
  readonly decimals?: number;
  readonly accent?: boolean;
}

const IMPACT_METRICS: readonly ImpactMetric[] = [
  { label: "Tempo médio de agendamento", target: 38, suffix: "s" },
  {
    label: "Redução de faltas com Pix",
    target: 64,
    prefix: "-",
    suffix: "%",
    accent: true,
  },
  {
    label: "Recorrência via fidelidade",
    target: 2.4,
    prefix: "+",
    suffix: "x",
    decimals: 1,
  },
];

const EDITORIAL_PILLARS = [
  {
    index: "01",
    title: "Taxas transparentes e flexíveis",
    detail:
      "Opere sem mensalidade (5% por pagamento) ou ative o plano Pro a partir de R$ 9,90/mês para pagar taxa mínima de 1%.",
  },
  {
    index: "02",
    title: "Zero app obrigatório para o cliente",
    detail: "Agendamento rápido no navegador em qualquer celular.",
  },
  {
    index: "03",
    title: "Vitrine própria e dados isolados",
    detail:
      "Cada barbearia opera em sua própria página exclusiva com total segurança.",
  },
] as const;

export function EditorialImpactSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const counterRefs = useRef<Array<HTMLSpanElement | null>>([]);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    registerGsapPlugins();

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add({ reduceMotion: MOTION_QUERIES.reducedMotion }, (context) => {
        const reduced = context.conditions?.reduceMotion;

        IMPACT_METRICS.forEach((metric, index) => {
          const el = counterRefs.current[index];
          if (!el) return;

          const formatValue = (val: number) => {
            const formatted = metric.decimals
              ? val.toFixed(metric.decimals)
              : Math.round(val).toString();
            return `${metric.prefix ?? ""}${formatted}${metric.suffix}`;
          };

          if (reduced) {
            el.textContent = formatValue(metric.target);
            return;
          }

          const proxy = { value: 0 };
          gsap.to(proxy, {
            value: metric.target,
            duration: 1.1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: "top 90%",
              once: true,
            },
            onUpdate: () => {
              el.textContent = formatValue(proxy.value);
            },
          });
        });
      });
    }, sectionRef);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <section
      id="metricas"
      ref={sectionRef}
      aria-labelledby="impact-heading"
      className="border-border border-b py-24 lg:py-36"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="mb-12 max-w-2xl">
          <p className="text-primary font-mono text-xs tracking-widest uppercase">
            03 / Impacto na Operação
          </p>
          <MaskedReveal triggerOnScroll className="mt-3">
            <h2
              id="impact-heading"
              className="font-display text-foreground text-3xl leading-[1.02] font-bold tracking-tight sm:text-5xl"
            >
              Construída para converter no balcão e no celular.
            </h2>
          </MaskedReveal>
        </div>

        {/* Faixa de métricas em tabular-nums com hairlines 1px */}
        <div className="border-border bg-surface mb-12 grid grid-cols-1 divide-y rounded-xl border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {IMPACT_METRICS.map((metric, index) => (
            <div key={metric.label} className="p-8">
              <p className="text-muted-foreground font-mono text-xs tracking-wider uppercase">
                {metric.label}
              </p>
              <p className="mt-3 font-mono text-4xl font-bold">
                <span
                  ref={(el) => {
                    counterRefs.current[index] = el;
                  }}
                  className={metric.accent ? "text-primary" : "text-foreground"}
                >
                  {`${metric.prefix ?? ""}${metric.decimals ? metric.target.toFixed(metric.decimals) : metric.target}${metric.suffix}`}
                </span>
              </p>
            </div>
          ))}
        </div>

        {/* Bento assimétrico 7/5 com CursorGlowCard */}
        <div className="mb-14 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <CursorGlowCard className="p-8 sm:p-10 lg:col-span-7">
            <div className="flex min-h-[220px] flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-primary font-mono text-xs tracking-widest uppercase">
                  Multi-Tenant Real
                </span>
                <ShieldCheck
                  className="text-primary size-5"
                  strokeWidth={ICON_STROKE_WIDTH}
                />
              </div>
              <div className="mt-8">
                <h3 className="font-display text-foreground text-2xl font-bold sm:text-3xl">
                  Vitrine exclusiva com a identidade da sua casa
                </h3>
                <p className="text-muted-foreground mt-3 max-w-xl text-sm leading-relaxed sm:text-base">
                  Cada barbearia opera isolada em sua própria URL, exibindo
                  serviços, especialidades por barbeiro e horários disponíveis
                  em tempo real.
                </p>
              </div>
            </div>
          </CursorGlowCard>

          <CursorGlowCard className="p-8 sm:p-10 lg:col-span-5">
            <div className="flex min-h-[220px] flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-primary font-mono text-xs tracking-widest uppercase">
                  Pix na Confirmação
                </span>
                <QrCode
                  className="text-primary size-5"
                  strokeWidth={ICON_STROKE_WIDTH}
                />
              </div>
              <div className="mt-8">
                <h3 className="font-display text-foreground text-2xl font-bold">
                  Cobrança segura sem duplicidade
                </h3>
                <p className="text-muted-foreground mt-3 text-sm leading-relaxed">
                  QR Code gerado na hora com proteção contra cobrança duplicada
                  e atualização automática do status de pagamento.
                </p>
              </div>
            </div>
          </CursorGlowCard>
        </div>

        {/* Lista editorial com hairlines 1px */}
        <div className="border-border divide-border divide-y border-t border-b">
          {EDITORIAL_PILLARS.map((pillar) => (
            <div
              key={pillar.index}
              className="grid grid-cols-1 gap-2 py-6 md:grid-cols-12 md:items-center md:gap-8"
            >
              <span className="text-primary font-mono text-xs md:col-span-2">
                {pillar.index}
              </span>
              <h3 className="font-display text-foreground text-lg font-bold md:col-span-5">
                {pillar.title}
              </h3>
              <p className="text-muted-foreground text-sm md:col-span-5">
                {pillar.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
