import { ArrowUpRight, Globe, Layers, ShoppingBag, Sparkles } from "lucide-react";
import { Container } from "@/components/ui/section";
import { Button } from "@/components/ui/button";

const MINISITES_FEATURES = [
  {
    icon: Layers,
    title: "Multi-Section Pages",
    detail: "Story blocks, galleries, FAQs, reviews & custom HTML/CSS/JS.",
  },
  {
    icon: ShoppingBag,
    title: "Product & Service Cards",
    detail: "Show pricing, photos & direct WhatsApp booking buttons.",
  },
  {
    icon: Sparkles,
    title: "48 Website Templates",
    detail: "Free responsive desktop & phone layouts ready in minutes.",
  },
];

export function MiniSitesPromo() {
  return (
    <section className="py-14 sm:py-20">
      <Container>
        <div className="reveal relative overflow-hidden rounded-3xl border border-border bg-card p-7 sm:p-10">
          <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
          <div className="grid items-center gap-8 lg:grid-cols-[1.25fr_1fr]">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                <Globe className="h-3.5 w-3.5" />
                Need more than links?
              </span>
              <h2 className="font-display mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
                Launch a full free website on MiniSites by CodeLove
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                LinkinBio is perfect for one smart list of links. When you want a complete small business website, store catalog, portfolio gallery or custom HTML/CSS/JS landing page, create it free at{" "}
                <span className="font-medium text-foreground">minisites.codelove.in</span>.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href="https://minisites.codelove.in"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button className="gap-2">
                    Create your website on MiniSites
                    <ArrowUpRight className="h-4 w-4" />
                  </Button>
                </a>
                <a
                  href="https://minisites.codelove.in/websites"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="outline" className="gap-1.5">
                    Browse connected websites
                  </Button>
                </a>
              </div>
            </div>

            <div className="grid gap-3">
              {MINISITES_FEATURES.map((item) => (
                <div
                  key={item.title}
                  className="flex items-start gap-3.5 rounded-2xl border border-border/80 bg-background/80 p-4"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <item.icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground">{item.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                      {item.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
