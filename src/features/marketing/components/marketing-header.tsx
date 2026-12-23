import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { MagneticButton } from "@/features/marketing/motion";
import { BrandMark } from "@/shared/ui/brand-mark";
import { ICON_STROKE_WIDTH } from "@/shared/ui/icon";

export function MarketingHeader() {
  return (
    <header className="border-border bg-background/95 sticky top-0 z-40 border-b backdrop-blur-sm">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
        <Link href="/" className="group flex items-center gap-3">
          <BrandMark />
          <div className="flex items-baseline gap-2">
            <span className="font-display text-foreground text-base font-bold tracking-tight">
              FENIX
            </span>
            <span className="text-muted-foreground font-mono text-[11px] tracking-widest uppercase">
              BARBERSHOP
            </span>
          </div>
        </Link>

        <nav
          aria-label="Navegação principal"
          className="text-muted-foreground hidden items-center gap-8 text-sm md:flex"
        >
          <a
            href="#vitrine"
            className="hover:text-foreground transition-colors"
          >
            Vitrine 3D
          </a>
          <a
            href="#operacao"
            className="hover:text-foreground transition-colors"
          >
            Operação
          </a>
          <a
            href="#acesso-rapido"
            className="hover:text-foreground transition-colors"
          >
            Sou Cliente
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="border-border text-foreground hover:border-primary/60 hidden min-h-11 items-center border px-4 font-mono text-xs tracking-wider uppercase transition-colors sm:inline-flex"
          >
            Entrar
          </Link>
          <MagneticButton href="/register/owner">
            <span>Criar Barbearia</span>
            <ArrowRight className="size-3.5" strokeWidth={ICON_STROKE_WIDTH} />
          </MagneticButton>
        </div>
      </div>
    </header>
  );
}
