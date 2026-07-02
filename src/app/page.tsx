import { SiteHeader } from "@/components/landing/site-header";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { PartnerTypes } from "@/components/landing/partner-types";
import { BusinessAreas } from "@/components/landing/business-areas";
import { Benefits } from "@/components/landing/benefits";
import { SiteFooter } from "@/components/landing/site-footer";
import { AssessmentWizard } from "@/components/assessment/assessment-wizard";
import { AIConsultantWidget } from "@/components/ai-consultant/ai-consultant-widget";

export default function Home() {
  return (
    <div className="relative min-h-screen flex flex-col bg-background">
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <HowItWorks />
        <PartnerTypes />
        <BusinessAreas />
        <Benefits />
      </main>
      <SiteFooter />

      {/* Global overlays — self-manage visibility via the UI store */}
      <AssessmentWizard />
      <AIConsultantWidget />
    </div>
  );
}
