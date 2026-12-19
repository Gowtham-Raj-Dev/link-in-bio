import Link from "next/link";
import { ArrowRight, ArrowUpRight, Globe, Layers, LifeBuoy, Mail, Search } from "lucide-react";
import { Container } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { MINISITES_URL } from "@/lib/help-request";

const MINISITES_FEATURES = [
  {
    icon: Layers,
    title: "A full multi-section website",
    detail: "Home, about, services, gallery, reviews and FAQ on one site. 60+ ready templates.",
  },
  {
    icon: Mail,
    title: "Contact forms",
    detail: "Visitors send enquiries from your site and you read every entry in your dashboard.",
  },
  {
    icon: Search,
    title: "Your own Google & SEO settings",
    detail: "Set your site's title, description and search preview so people can find you.",
  },
];

export function MiniSitesPromo() {
  return (
    <section className="py-14 sm:py-20">
      <Container>
        <div className="reveal relative overflow-hidden rounded-3xl border border-border bg-card p-6 sm:p-10">
          <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
          <div className="relative grid items-center gap-8 lg:grid-cols-[1.25fr_1fr]">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                <Globe className="h-3.5 w-3.5" />
                Need a website?
              </span>
              <h2 className="font-display mt-4 text-2xl font-bold tracking-tight text-balance sm:text-3xl">
                Need a full website, not just links? Build one free on MiniSites
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                LinkinBio gives you one smart page of links. When your business needs a proper website,
                MiniSites, our sister tool by CodeLove, builds it for you with ready templates.
              </p>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <a href={MINISITES_URL} target="_blank" rel="noopener noreferrer">
                  <Button className="w-full gap-2 sm:w-auto">
                    Build your website on MiniSites
                    <ArrowUpRight className="h-4 w-4" />
                  </Button>
                </a>
                <a
                  href="https://minisites.codelove.in/websites?from=linkinbio"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="outline" className="w-full gap-1.5 sm:w-auto">
                    See websites made with it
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

          {/* Done-for-you help, for people who would rather not build it themselves. */}
          <div className="relative mt-8 flex flex-col gap-4 rounded-2xl border border-primary/20 bg-primary/[0.06] p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3.5">
              <span className="brand-gradient flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white">
                <LifeBuoy className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground">
                  Need help? We&apos;ll create your profile for you
                </p>
                <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                  Tell us your name, WhatsApp or email and what you need. We&apos;ll set up your
                  Link in Bio page or website and reply to you.
                </p>
              </div>
            </div>
            <Link href="/help" className="shrink-0">
              <Button variant="secondary" className="w-full gap-1.5 sm:w-auto">
                Ask us for help <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
