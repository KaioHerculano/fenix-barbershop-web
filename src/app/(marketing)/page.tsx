import { EditorialImpactSection } from "@/features/marketing/components/editorial-impact-section";
import { HeroShowcaseSection } from "@/features/marketing/components/hero-showcase-section";
import { MarketingHeader } from "@/features/marketing/components/marketing-header";
import { QuickAccessCtaSection } from "@/features/marketing/components/quick-access-cta-section";
import { SaasScrollytelling } from "@/features/marketing/components/saas-scrollytelling";

export default function HomePage() {
  return (
    <div className="bg-background text-foreground flex min-h-dvh flex-col">
      <MarketingHeader />

      <main id="main-content" className="flex-1">
        <HeroShowcaseSection />
        <SaasScrollytelling />
        <EditorialImpactSection />
        <QuickAccessCtaSection />
      </main>

      <footer className="border-border border-t px-6 py-8 lg:px-10">
        <div className="text-muted-foreground mx-auto flex w-full max-w-7xl flex-col gap-2 font-mono text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>FENIX BARBERSHOP · PLATAFORMA MULTI-TENANT</p>
          <p>ESTÉTICA CARVÃO &amp; COBRE · WCAG 2.1 AA</p>
        </div>
      </footer>
    </div>
  );
}
