import type { PlatformProfile } from "@/shared/types";
import { BrandMark } from "@/shared/ui/brand-mark";

const PLATFORM_PROFILES: readonly PlatformProfile[] = [
  {
    id: "customer",
    badge: "Clientes",
    title: "Agendamento direto e fidelidade",
    description:
      "Explore serviços, barbeiros e horários reais da sua barbearia, acompanhe agendamentos, pague via Pix e resgate pontos.",
  },
  {
    id: "barber",
    badge: "Barbeiros",
    title: "Operação ágil no atendimento",
    description:
      "Aceite convites da sua barbearia e conclua atendimentos com segurança e rastreabilidade diretamente pela web.",
  },
  {
    id: "owner",
    badge: "Proprietários",
    title: "Gestão multi-tenant organizada",
    description:
      "Cadastre sua barbearia, convide barbeiros para a equipe e ofereça uma vitrine dedicada com identidade exclusiva.",
  },
];

export default function HomePage() {
  return (
    <div className="bg-background text-foreground flex min-h-dvh flex-col">
      <header className="border-border bg-surface/80 border-b backdrop-blur-sm">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <BrandMark />
            <div className="flex flex-col">
              <span className="font-display text-foreground text-lg font-semibold tracking-tight">
                Fenix BarberShop
              </span>
              <span className="text-muted-foreground text-xs">
                Plataforma Web Multi-Tenant
              </span>
            </div>
          </div>
          <span className="bg-primary text-primary-foreground inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold">
            Fundação · Ciclo 1
          </span>
        </div>
      </header>

      <main
        id="main-content"
        className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-12 px-4 py-12 sm:px-6 sm:py-16"
      >
        <section aria-labelledby="hero-heading" className="max-w-2xl space-y-5">
          <p className="text-primary text-xs font-semibold tracking-[0.2em] uppercase">
            Experiência Dark &amp; Gold
          </p>
          <h1
            id="hero-heading"
            className="font-display text-foreground text-3xl leading-tight font-semibold tracking-tight sm:text-5xl"
          >
            Precisão no agendamento, excelência em cada atendimento.
          </h1>
          <p className="text-muted-foreground text-base leading-relaxed sm:text-lg">
            Esta é a fundação web oficial da{" "}
            <strong className="text-foreground font-medium">
              Fenix BarberShop
            </strong>
            . Os fluxos de autenticação, vitrine de barbearias, agenda online,
            Pix e fidelidade serão habilitados progressivamente ao longo do
            Ciclo 1.
          </p>
        </section>

        <section aria-labelledby="profiles-heading" className="space-y-4">
          <h2
            id="profiles-heading"
            className="text-muted-foreground text-sm font-semibold tracking-wider uppercase"
          >
            Perfis atendidos pela plataforma
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {PLATFORM_PROFILES.map((profile) => (
              <article
                key={profile.id}
                className="border-border bg-surface hover:bg-surface-elevated flex flex-col gap-3 rounded-xl border p-5 transition-colors"
              >
                <span className="border-primary/40 bg-background text-primary w-fit rounded-md border px-2.5 py-0.5 text-xs font-medium">
                  {profile.badge}
                </span>
                <h3 className="text-foreground text-base font-semibold">
                  {profile.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {profile.description}
                </p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-border bg-surface/50 border-t">
        <div className="text-muted-foreground mx-auto flex w-full max-w-5xl flex-col gap-2 px-4 py-6 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>Fenix BarberShop Web — Ciclo 1</p>
          <p>Interface projetada com contraste WCAG 2.1 AA</p>
        </div>
      </footer>
    </div>
  );
}
