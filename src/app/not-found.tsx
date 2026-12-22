import Link from "next/link";
import { BrandMark } from "@/shared/ui/brand-mark";

export default function NotFoundPage() {
  return (
    <main
      id="main-content"
      className="bg-background text-foreground flex min-h-dvh flex-col items-center justify-center px-4 text-center"
    >
      <div className="border-border bg-surface flex max-w-md flex-col items-center gap-5 rounded-xl border p-8">
        <BrandMark />
        <p className="text-primary text-xs font-semibold tracking-[0.2em] uppercase">
          Erro 404
        </p>
        <h1 className="font-display text-foreground text-2xl font-semibold">
          Página não encontrada
        </h1>
        <p className="text-muted-foreground text-sm leading-relaxed">
          O endereço solicitado não existe ou ainda não está disponível nesta
          etapa da plataforma.
        </p>
        <Link
          href="/"
          className="bg-primary text-primary-foreground hover:bg-primary-hover inline-flex min-h-11 items-center justify-center rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors"
        >
          Voltar para o início
        </Link>
      </div>
    </main>
  );
}
