import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/section";
import { PageHero } from "@/components/marketing/prose";
import { PublicTemplateGallery } from "@/components/templates/public-template-gallery";
import { BRAND } from "@/lib/constants";
import { MINISITES_URL } from "@/lib/help-request";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { TEMPLATES } from "@/lib/templates";
import { THEMES } from "@/lib/themes";

export const metadata: Metadata = pageMetadata({
  title: "Free Link in Bio Templates",
  description: `${TEMPLATES.length} free link in bio templates for creators, shops, cafes, coaches, developers, musicians and weddings. Preview on mobile and desktop, then use one in a click.`,
  path: "/templates",
});

const FAQ = [
  {
    q: "Are these link in bio templates free?",
    a: `Yes. Every template, all ${THEMES.length} color themes and the layout options are free on LinkinBio by CodeLove. There is no paid plan that unlocks extra templates.`,
  },
  {
    q: "Will a template change my name, photo or links?",
    a: "No. A template only changes the design: theme colors, mobile layout, desktop layout, buttons and background. Your name, photo, bio and links stay the same. If your page has no links yet, you can choose to start with the template's example links and edit them.",
  },
  {
    q: "Can I change a template after I pick it?",
    a: "Yes. After applying a template you can switch the theme, the mobile and desktop layouts, the font, button shape, button style and background effect from the Appearance page, or design your own colors in the Create tab.",
  },
  {
    q: "Do the templates work on desktop too?",
    a: "Yes. Each template has a phone layout and a separate desktop layout, such as a split view, bento grid or magazine header. Use the Mobile and Desktop switch above the gallery to see both.",
  },
];

const itemListJsonLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Free link in bio templates",
  numberOfItems: TEMPLATES.length,
  itemListElement: TEMPLATES.map((tpl, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: `${tpl.name} link in bio template`,
    description: tpl.description,
  })),
};

export default function TemplatesPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([breadcrumbJsonLd("Templates", "/templates"), itemListJsonLd]),
        }}
      />
      <PageHero
        eyebrow="Templates"
        title="Free link in bio templates"
        subtitle={`${TEMPLATES.length} ready-made designs for creators, shops, cafes, coaches, developers, musicians and events. Each one sets the colors, the phone layout and the desktop layout together.`}
      />

      <Container className="py-12 sm:py-16">
        <PublicTemplateGallery />
      </Container>

      <Container className="pb-16">
        <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-2">
          <section>
            <h2 className="text-xl font-bold tracking-tight sm:text-2xl">How to use a template</h2>
            <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-relaxed text-muted-foreground">
              <li>
                Pick a template above and tap <strong className="text-foreground">Use this template</strong>.
              </li>
              <li>
                Sign in with Google or email. It is free, and your page is saved to your account so it
                works on every device.
              </li>
              <li>
                The template is applied to your page. Add your photo, name, bio and links, or keep the
                example links and edit them.
              </li>
              <li>
                Copy your link, <span className="font-mono text-foreground">linkinbio.codelove.in/u/yourname</span>,
                and paste it in your Instagram, YouTube or WhatsApp bio.
              </li>
            </ol>
            <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
              Want only the colors? Browse all {THEMES.length} themes in the{" "}
              <Link href="/#themes" className="font-medium text-primary hover:underline">
                theme gallery
              </Link>
              . New here? Read{" "}
              <Link href="/free-link-in-bio" className="font-medium text-primary hover:underline">
                how the free link in bio works
              </Link>{" "}
              or see{" "}
              <Link href="/link-in-bio-for-small-business" className="font-medium text-primary hover:underline">
                link in bio for small business
              </Link>
              .
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Need a full website, not just a link page? Pick from 60+ website templates on{" "}
              <a
                href={MINISITES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-primary hover:underline"
              >
                MiniSites
              </a>
              , or{" "}
              <Link href="/help" className="font-medium text-primary hover:underline">
                ask us to set up your page for you
              </Link>
              .
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold tracking-tight sm:text-2xl">Template questions</h2>
            <div className="mt-4 space-y-3">
              {FAQ.map((item) => (
                <details key={item.q} className="group rounded-xl border border-border bg-card p-4">
                  <summary className="cursor-pointer list-none text-sm font-semibold">{item.q}</summary>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.a}</p>
                </details>
              ))}
            </div>
            <p className="mt-5 text-xs text-muted-foreground">
              {BRAND.name} is a free link in bio maker by CodeLove, built in India.
            </p>
          </section>
        </div>
      </Container>
    </>
  );
}
