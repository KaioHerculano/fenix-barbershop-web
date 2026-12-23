"use client";

import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { MagneticButton, MaskedReveal } from "@/features/marketing/motion";
import { ICON_STROKE_WIDTH } from "@/shared/ui/icon";

export function QuickAccessCtaSection() {
  const router = useRouter();
  const [slugInput, setSlugInput] = useState("navalha-nobre");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const sanitized = slugInput
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "");

    if (!sanitized) {
      setErrorMessage(
        "Informe o código válido da barbearia (letras, números e hífens).",
      );
      return;
    }

    setErrorMessage(null);
    router.push(`/${sanitized}`);
  };

  return (
    <section
      id="acesso-rapido"
      aria-labelledby="quick-access-heading"
      className="py-24 lg:py-36"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-6 lg:grid-cols-12 lg:gap-12 lg:px-10">
        <div className="lg:col-span-6">
          <p className="text-primary font-mono text-xs tracking-widest uppercase">
            04 / Acesso Direto do Cliente
          </p>
          <MaskedReveal triggerOnScroll className="mt-3">
            <h2
              id="quick-access-heading"
              className="font-display text-foreground text-3xl leading-[1.02] font-bold tracking-tight sm:text-5xl"
            >
              Já conhece a barbearia? Entre pelo código.
            </h2>
          </MaskedReveal>

          <form
            onSubmit={handleSubmit}
            className="mt-8 flex max-w-lg flex-col gap-3 sm:flex-row"
            noValidate
          >
            <div className="border-border bg-surface focus-within:border-primary flex flex-1 items-center border px-4">
              <span className="text-muted-foreground mr-1 font-mono text-xs">
                fenix.app/
              </span>
              <input
                type="text"
                value={slugInput}
                onChange={(e) => {
                  setSlugInput(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                aria-label="Código da barbearia"
                placeholder="sua-barbearia"
                className="text-foreground min-h-11 w-full bg-transparent py-3 font-mono text-sm focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="border-primary text-primary hover:bg-primary hover:text-primary-foreground min-h-11 border px-6 py-3 font-mono text-xs font-semibold tracking-wider uppercase transition-colors"
            >
              Abrir Vitrine
            </button>
          </form>

          {errorMessage ? (
            <p role="alert" className="text-destructive mt-2 font-mono text-xs">
              {errorMessage}
            </p>
          ) : null}
        </div>

        <div className="border-border bg-surface border p-8 sm:p-10 lg:col-span-6">
          <p className="text-primary font-mono text-xs tracking-widest uppercase">
            Para Proprietários
          </p>
          <h3 className="font-display text-foreground mt-2 text-2xl font-bold sm:text-3xl">
            Coloque sua barbearia no ar em menos de 3 minutos.
          </h3>
          <p className="text-muted-foreground mt-3 text-sm leading-relaxed sm:text-base">
            Crie sua conta de proprietário, convide sua equipe de barbeiros por
            link único e comece a receber agendamentos hoje.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <MagneticButton href="/register/owner">
              <span>Cadastrar Minha Barbearia</span>
              <ArrowRight className="size-4" strokeWidth={ICON_STROKE_WIDTH} />
            </MagneticButton>
          </div>
        </div>
      </div>
    </section>
  );
}
