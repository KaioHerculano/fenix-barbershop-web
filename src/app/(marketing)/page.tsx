import { EditorialImpactSection } from "@/features/marketing/components/editorial-impact-section";
import { HeroShowcaseSection } from "@/features/marketing/components/hero-showcase-section";
import { MarketingFooter } from "@/features/marketing/components/marketing-footer";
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

      <MarketingFooter />
    </div>
  );
}
