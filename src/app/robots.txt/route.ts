import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-static";

// A route handler instead of app/robots.ts so the file can carry comments.
// Every route stays crawlable: /dashboard/, /u/, and /login carry a noindex tag,
// which crawlers can only see if robots.txt allows them to fetch the page.
const DISALLOW: string[] = [];

const WELCOME_BOTS = [
  "Googlebot",
  "Bingbot",
  "Applebot",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "meta-externalagent",
  "Amazonbot",
  "DuckAssistBot",
  "MistralAI-User",
  "CCBot",
];

function group(userAgent: string) {
  return [
    `User-agent: ${userAgent}`,
    "Allow: /",
    ...DISALLOW.map((path) => `Disallow: ${path}`),
  ].join("\n");
}

export function GET() {
  const body = [
    "# LinkinBio by CodeLove is updated often. All pages are open to crawl;",
    "# AI assistants can read /llms.txt and /llms-full.txt. Private/auth routes use",
    "# noindex meta tags instead of Disallow so Search Console reports stay clean.",
    "",
    group("*"),
    "",
    ...WELCOME_BOTS.flatMap((bot) => [group(bot), ""]),
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    "",
  ].join("\n");

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
