import type { Metadata } from "next";
import { Hero } from "@/components/landing/hero";
import { Platforms } from "@/components/landing/platforms";
import { FeaturedProfiles } from "@/components/landing/featured-profiles";
import { Audience } from "@/components/landing/audience";
import { Features } from "@/components/landing/features";
import { ThemesShowcase } from "@/components/landing/themes-showcase";
import { AnalyticsSection } from "@/components/landing/analytics-section";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Faq } from "@/components/landing/faq";
import { Cta } from "@/components/landing/cta";
import { Guides } from "@/components/landing/guides";
import { UseCases } from "@/components/landing/use-cases";
import { AdRow } from "@/components/ads/AdRow";
import { HOME_JSON_LD } from "@/lib/seo";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <AdRow kind="strip" />
      <Platforms />
      <FeaturedProfiles />
      <Audience />
      <AdRow kind="boxes" max={4} />
      <Features />
      <ThemesShowcase />
      <AdRow kind="strip" />
      <AnalyticsSection />
      <HowItWorks />
      <AdRow kind="boxes" max={4} />
      <UseCases />
      <Faq />
      <AdRow kind="strip" />
      <Guides />
      <AdRow kind="boxes" max={4} />
      <Cta />
      {/* Structured data: the product and the FAQ shown above. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(HOME_JSON_LD) }}
      />
    </>
  );
}
