import type { Metadata } from "next";
import { Hero } from "@/components/landing/hero";
import { Platforms } from "@/components/landing/platforms";
import { FeaturedProfiles } from "@/components/landing/featured-profiles";
import { Audience } from "@/components/landing/audience";
import { Features } from "@/components/landing/features";
import { ThemesShowcase } from "@/components/landing/themes-showcase";
import { MiniSitesPromo } from "@/components/landing/minisites-promo";
import { AnalyticsSection } from "@/components/landing/analytics-section";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Faq } from "@/components/landing/faq";
import { Cta } from "@/components/landing/cta";
import { Guides } from "@/components/landing/guides";
import { UseCases } from "@/components/landing/use-cases";
import { HOME_JSON_LD } from "@/lib/seo";
import { BRAND } from "@/lib/constants";

export const metadata: Metadata = {
  // Absolute: the layout's title template must not add a second brand suffix.
  title: { absolute: BRAND.seoTitle },
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedProfiles />
      <Platforms />
      <Audience />
      <Features />
      <ThemesShowcase />
      <MiniSitesPromo />
      <AnalyticsSection />
      <HowItWorks />
      <UseCases />
      <Faq />
      <Guides />
      <Cta />
      {/* Structured data: the product and the FAQ shown above. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(HOME_JSON_LD) }}
      />
    </>
  );
}
