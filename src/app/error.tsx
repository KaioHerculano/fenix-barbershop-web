"use client";

import { useEffect } from "react";
import { BrandMark } from "@/shared/ui/brand-mark";

interface ErrorBoundaryProps {
  readonly error: Error & { readonly digest?: string };
  readonly reset: () => void;
}

export default function ErrorBoundary({ error, reset }: ErrorBoundaryProps) {
  useEffect(() => {
    console.error("Unhandled application error:", error);
  }, [error]);

  return (
    <main
      id="main-content"
      role="alert"
      className="bg-background text-foreground flex min-h-dvh flex-col items-center justify-center px-4 text-center"
    >
      <div className="border-border bg-surface flex max-w-md flex-col items-center gap-5 rounded-xl border p-8">
        <BrandMark />
        <p className="text-destructive text-xs font-semibold tracking-[0.2em] uppercase">
          Erro inesperado
        </p>
        <h1 className="font-display text-foreground text-2xl font-semibold">
          Não foi possível carregar esta página
        </h1>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Ocorreu uma falha inesperada na interface. Tente recarregar a seção.
        </p>
        {error.digest ? (
          <p className="text-muted-foreground font-mono text-xs">
            Referência: {error.digest}
          </p>
        ) : null}
        <button
          type="button"
          onClick={reset}
          className="bg-primary text-primary-foreground hover:bg-primary-hover inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors"
        >
          Tentar novamente
        </button>
      </div>
    </main>
  );
}
