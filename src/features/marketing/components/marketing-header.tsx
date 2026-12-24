import Link from "next/link";
import { MagneticButton } from "@/features/marketing/motion";
import { BrandMark } from "@/shared/ui/brand-mark";

export function MarketingHeader() {
  return (
    <header className="border-border bg-background/95 sticky top-0 z-40 border-b backdrop-blur-sm">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-3.5 lg:px-10">
        <Link href="/" className="group flex items-center gap-3">
          <BrandMark />
          <span className="font-display text-foreground text-base font-bold tracking-tight">
            FENIX BARBERSHOP
          </span>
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
            Agendamento
          </a>
          <a
            href="#metricas"
            className="hover:text-foreground transition-colors"
          >
            Impacto
          </a>
          <a
            href="#acesso-rapido"
            className="hover:text-foreground transition-colors"
          >
            Sou Cliente
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <MagneticButton href="/register/owner">
            <span>Criar Barbearia</span>
          </MagneticButton>
          <Link
            href="/login"
            className="text-muted-foreground hover:text-foreground hidden min-h-11 items-center px-3 text-sm font-medium transition-colors sm:inline-flex"
          >
            Login
          </Link>
        </div>
      </div>
    </header>
  );
}
