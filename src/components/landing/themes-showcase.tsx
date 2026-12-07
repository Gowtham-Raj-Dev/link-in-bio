import { Container, SectionHeading } from "@/components/ui/section";
import { ThemeCarousel } from "@/components/landing/theme-carousel";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { THEMES } from "@/lib/themes";
import { TEMPLATES } from "@/lib/templates";

/** Every built-in theme, shown on a sample page in a looping carousel. */
export function ThemesShowcase() {
  return (
    <section id="themes" className="overflow-hidden py-20 sm:py-28">
      <Container>
        <SectionHeading
          eyebrow="Themes"
          title="Pick a look that feels like you"
          subtitle={`${THEMES.length} themes are built in, from clean and minimal to bold and neon. Prefer your own style? Use a background photo instead.`}
        />
      </Container>
      <ThemeCarousel />
      <Container className="mt-10 text-center">
        <Link
          href="/templates"
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-5 py-2.5 text-sm font-semibold transition-colors hover:border-primary/50"
        >
          Browse {TEMPLATES.length} ready-made templates <ArrowRight className="h-4 w-4" />
        </Link>
      </Container>
    </section>
  );
}
