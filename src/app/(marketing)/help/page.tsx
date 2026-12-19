import type { Metadata } from "next";
import { ArrowUpRight, ClipboardList, MessageCircle, Sparkles } from "lucide-react";
import { Container } from "@/components/ui/section";
import { Card } from "@/components/ui/card";
import { PageHero } from "@/components/marketing/prose";
import { HelpRequestForm } from "@/components/marketing/help-request-form";
import { MINISITES_URL } from "@/lib/help-request";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Need Help? We'll Set Up Your Page",
  description:
    "Tell us your name, WhatsApp or email and what you need. We'll create your Link in Bio page or a MiniSites website for you and reply on WhatsApp or email.",
  path: "/help",
});

const STEPS = [
  {
    icon: ClipboardList,
    title: "Tell us what you need",
    text: "Your name, your WhatsApp number or email, and a few words about your page or business.",
  },
  {
    icon: Sparkles,
    title: "We create it for you",
    text: "We set up your Link in Bio profile, or a full website on MiniSites, with your links and details.",
  },
  {
    icon: MessageCircle,
    title: "We reply to you",
    text: "We message you on WhatsApp or email with your page and anything we need to finish it.",
  },
];

export default function HelpPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd("Help", "/help")) }}
      />
      <PageHero
        eyebrow="Need help?"
        title="We'll create your profile for you"
        subtitle="Not sure where to start? Tell us about you and we'll build your Link in Bio page, or a MiniSites website, and reply on WhatsApp or email."
      />
      <Container className="py-12 sm:py-16">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-10">
          <div className="space-y-4">
            {STEPS.map((step, i) => (
              <Card key={step.title} className="flex items-start gap-3 p-5">
                <span className="brand-gradient flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white">
                  <step.icon className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold">
                    {i + 1}. {step.title}
                  </p>
                  <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
                </div>
              </Card>
            ))}
            <Card className="p-5">
              <p className="text-sm font-semibold">Need more than a link page?</p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                MiniSites builds a full website with many sections, contact forms and its own Google
                search settings. Pick &ldquo;Website&rdquo; in the form, or try it yourself.
              </p>
              <a
                href={MINISITES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
              >
                Open MiniSites <ArrowUpRight className="h-4 w-4" />
              </a>
            </Card>
          </div>

          <Card className="relative p-5 sm:p-8">
            <h2 className="text-lg font-semibold">Send us your request</h2>
            <p className="mb-6 mt-1 text-sm text-muted-foreground">
              Fill in what you can. We&apos;ll ask if we need anything else.
            </p>
            <HelpRequestForm />
          </Card>
        </div>
      </Container>
    </>
  );
}
