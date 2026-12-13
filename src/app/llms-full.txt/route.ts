import { BLOG_POSTS } from "@/lib/blog";
import { BRAND, CODELOVE_NETWORK } from "@/lib/constants";
import { LANDING_PAGES } from "@/lib/landing-pages";
import { TEMPLATES } from "@/lib/templates";
import { THEMES } from "@/lib/themes";

export const dynamic = "force-static";

export function GET() {
  const lines = [
    `# ${BRAND.name} (${BRAND.url}) — Full AI Reference`,
    "",
    `> ${BRAND.description} Built by ${BRAND.founder} (${BRAND.founderUrl}) at ${BRAND.developedBy}. 100% free with zero paywalls.`,
    "",
    `Overview: ${BRAND.url}/llms.txt · Sitemap: ${BRAND.url}/sitemap.xml`,
    "",
    "## Key Capabilities",
    `- Public URLs at ${BRAND.url}/u/<username> with QR sharing and custom SEO title/description`,
    `- ${THEMES.length} built-in color themes (new accounts get a shuffled random theme automatically; switch anytime)`,
    `- ${TEMPLATES.length} ready-made creator & business templates`,
    "- 12 mobile layouts + 12 separate desktop layouts + Custom Theme Studio (gradients, patterns, opacity, blur, shadows, fonts)",
    "- Auto-embedded YouTube & Spotify players, section headers, link animations, and 10 social link platforms",
    "- Real per-day IST views, clicks, and per-link click analytics, plus user-controlled CodeLove floater toggle",
    "",
    `## Color Themes (${THEMES.length})`,
    ...THEMES.map((t) => `- **${t.name}** (\`${t.id}\`, ${t.tag}, ${t.layout} layout): ${t.description}`),
    "",
    `## Templates (${TEMPLATES.length})`,
    ...TEMPLATES.map((tpl) => `- **${tpl.name}** (${tpl.category} · ${tpl.bestFor}): ${tpl.description}`),
    "",
    "## Use-Case Guides & FAQs",
    ...LANDING_PAGES.flatMap((p) => [
      `### ${p.title} (${BRAND.url}/${p.slug})`,
      p.intro,
      ...p.faqs.map((f) => `- Q: ${f.question} A: ${f.answer}`),
      "",
    ]),
    "## Blog Articles",
    ...BLOG_POSTS.map((b) => `- [${b.title}](${BRAND.url}/blog/${b.slug}) (${b.readingTime}): ${b.description}`),
    "",
    "## CodeLove Network",
    ...CODELOVE_NETWORK.map((n) => `- [${n.label}](${n.href}): ${n.description}`),
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
