import Link from "next/link";
import { BrandMark } from "@/shared/ui/brand-mark";

const NAVIGATION_LINKS = [
  { href: "#vitrine", label: "Vitrine 3D" },
  { href: "#operacao", label: "Fluxo Operacional" },
  { href: "#impacto", label: "Resultados" },
  { href: "#acesso", label: "Acessar Vitrine" },
] as const;

export function MarketingFooter() {
  return (
    <footer className="border-border bg-background border-t">
      <div className="mx-auto w-full max-w-7xl px-6 py-14 lg:px-10">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link
              href="#vitrine"
              className="group inline-flex items-center gap-3"
            >
              <BrandMark />
              <span className="font-display text-foreground text-sm font-bold tracking-wider uppercase">
                Fenix BarberShop
              </span>
            </Link>
            <p className="text-muted-foreground mt-4 max-w-sm text-sm leading-relaxed">
              Agendamento online, pagamento Pix na confirmação e gestão
              inteligente para barbearias de alto padrão.
            </p>
          </div>

          <div className="md:col-span-4">
            <p className="text-muted-foreground font-mono text-[11px] tracking-widest uppercase">
              Navegação
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {NAVIGATION_LINKS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="text-muted-foreground font-mono text-[11px] tracking-widest uppercase">
              Plataforma
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  href="/auth/register"
                  className="text-primary hover:text-primary/80 font-medium transition-colors"
                >
                  Criar Barbearia
                </Link>
              </li>
              <li>
                <Link
                  href="/auth/login"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Entrar na Conta
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-border text-muted-foreground mt-12 flex flex-col gap-3 border-t pt-6 font-mono text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Fenix BarberShop. Todos os direitos reservados.</p>
          <p>Agendamento 24h · Pix Instantâneo</p>
        </div>
      </div>
    </footer>
  );
}
