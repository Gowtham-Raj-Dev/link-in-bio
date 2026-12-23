import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import RouteScrollReset from "@/components/RouteScrollReset";
import { BRAND } from "@/lib/constants";
import { ADSENSE_CLIENT, GA_MEASUREMENT_ID } from "@/lib/adsense";
import Script from "next/script";
import { KEYWORDS, OG_IMAGE, SITE_JSON_LD } from "@/lib/seo";
import { ADMAVEN_SCRIPT } from "@/lib/admaven";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Display face for marketing headings.
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(BRAND.url),
  title: {
    default: BRAND.seoTitle,
    template: `%s · ${BRAND.name} by CodeLove`,
  },
  description: BRAND.description,
  applicationName: BRAND.name,
  category: "technology",
  keywords: KEYWORDS,
  authors: [{ name: BRAND.founder, url: BRAND.founderUrl }],
  creator: BRAND.founder,
  publisher: BRAND.developedBy,
  icons: {
    icon: [{ url: "/favicon.ico" }],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: BRAND.name,
    title: BRAND.seoTitle,
    description: BRAND.description,
    url: BRAND.url,
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: BRAND.seoTitle,
    description: BRAND.description,
    creator: "@codelove_in",
    images: [OG_IMAGE.url],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en-IN"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${bricolage.variable} h-full antialiased overflow-x-clip`}
    >
      <head>
        {/* First thing in <head>: apply the saved/system colour mode before anything can paint,
            so a refresh in dark mode never flashes white. It also keeps watching <html>: if a
            hydration error ever makes React re-render the whole document, React wipes the
            attributes this script set (class "dark", color-scheme), and the observer puts them
            back in a microtask, before the browser paints. window.__lbMode is the chosen mode;
            ThemeProvider updates it when the user toggles. On a profile link (/u/name) it also
            paints <html> in that profile's background colour saved on the last visit
            (window.__lbPbg, see u/[username]/client-page.tsx), so a dark profile never opens
            on a white page while it loads. If an account was signed in on the last visit
            (localStorage linkinbio:me, written by lib/auth-context.tsx) it adds class lb-in, which
            hides the "Log in / Start free" buttons until Firebase answers (globals.css). */}
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var k='linkinbio:color-mode';var m=localStorage.getItem(k);if(m!=='light'&&m!=='dark'){m=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}var e=document.documentElement;window.__lbMode=m;try{window.__lbIn=!!localStorage.getItem('linkinbio:me');}catch(z){}try{var p=location.pathname.match(/^\\/u\\/([^\\/]+)/);if(p){var c=localStorage.getItem('linkinbio:pbg:'+decodeURIComponent(p[1]).toLowerCase());if(c)window.__lbPbg=c;}}catch(y){}var a=function(){var w=window.__lbMode,d=w==='dark',c=window.__lbPbg,i=!!window.__lbIn;if(e.classList.contains('lb-in')!==i)e.classList.toggle('lb-in',i);if(e.classList.contains('dark')!==d)e.classList.toggle('dark',d);if(e.style.colorScheme!==w)e.style.colorScheme=w;if(location.pathname.indexOf('/u/')===0&&!e.classList.contains('route-profile'))e.classList.add('route-profile');if(c){if(e.style.getPropertyValue('--lb-pbg')!==c)e.style.setProperty('--lb-pbg',c);if(!e.classList.contains('lb-pbg'))e.classList.add('lb-pbg');}};a();new MutationObserver(a).observe(e,{attributes:true,attributeFilter:['class','style']});}catch(x){}})();`,
          }}
        />
        <link rel="sitemap" type="application/xml" href="https://linkinbio.codelove.in/sitemap.xml" />
        {/* A ternary, not `&&`: an empty ID would otherwise render "" into
            <head>, which breaks hydration and drops the stylesheet. */}
        {ADSENSE_CLIENT ? (
          <>
            <meta name="google-adsense-account" content={ADSENSE_CLIENT} />
            {/* No ads of any kind on creators' public pages (/u/<username>), so the tag is skipped there. */}
            <script
              suppressHydrationWarning
              dangerouslySetInnerHTML={{
                __html: `if(location.pathname.indexOf("/u/")!==0){var s=document.createElement("script");s.async=true;s.crossOrigin="anonymous";s.src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}";document.head.appendChild(s);}`,
              }}
            />
          </>
        ) : null}
        {/* CodeLove Analytics (admin.codelove.in). async, not defer: React treats <script async src> as a resource and
            skips it during hydration; a defer script gets compared with the script AdSense inserts into <head>. */}
        <script async src="https://admin.codelove.in/t.js" />
        {/* AdMaven Pop + Floater: switch on or off in src/lib/admaven.ts */}
        {ADMAVEN_SCRIPT ? <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: ADMAVEN_SCRIPT }} /> : null}
      </head>
      <body className="min-h-full overflow-x-clip" suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(SITE_JSON_LD) }}
        />
        <Providers>
          <RouteScrollReset />
          {children}
        </Providers>
        {/* Google Analytics — only once a measurement ID is set in src/lib/adsense.ts */}
        {GA_MEASUREMENT_ID ? (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`} strategy="afterInteractive" />
            <Script id="ga-init" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_MEASUREMENT_ID}');`}
            </Script>
          </>
        ) : null}
      </body>
    </html>
  );
}
