/** Keyword landing pages. One page per search phrase the site targets, so
 *  each keyword has a page whose title, H1 and copy are written for it.
 *  Every page links to its related pages and the footer links to all of
 *  them, so the set is connected and crawlable from anywhere on the site.
 *  New entries are picked up by the route, the sitemap and the footer. */

export interface LandingSection {
  heading: string;
  body: string[];
  bullets?: string[];
}

export interface LandingPage {
  slug: string;
  /** Short label used in the footer and related links. */
  label: string;
  /** The main phrase this page is written for. */
  keyword: string;
  /** Other phrases the page also covers (used in the keywords meta tag). */
  alsoFor: string[];
  title: string;
  description: string;
  h1: string;
  intro: string;
  sections: LandingSection[];
  steps: string[];
  faqs: { question: string; answer: string }[];
  related: string[];
}

export const LANDING_PAGES: LandingPage[] = [
  {
    slug: "free-link-in-bio",
    label: "Free link in bio",
    keyword: "free link in bio",
    alsoFor: ["one link for all social media", "link in bio", "free bio link"],
    title: "Free Link in Bio: One Link for All Social Media",
    description:
      "Make a free link in bio page in two minutes: one link for Instagram, YouTube, WhatsApp and more, with modern templates and click analytics.",
    h1: "A free link in bio, with one link for all your social media",
    intro:
      "Most apps give you room for a single link. LinkinBio turns that one link into a page that holds all of them: your Instagram, YouTube channel, WhatsApp number, shop, portfolio and anything else you want people to find. It is free, it works on every phone, and you can set it up in about two minutes.",
    sections: [
      {
        heading: "What you get for free",
        body: [
          "There is no trial and no locked starter plan. Everything below is included on a free account during early access.",
        ],
        bullets: [
          "Unlimited links, with section headers to group them",
          "Modern templates with different layouts, button styles and fonts",
          "Your own background photo, with dimming and blur controls",
          "Social icons for Instagram, YouTube, WhatsApp, Telegram, LinkedIn, GitHub, X and more",
          "YouTube and Spotify links that play right on your page",
          "Profile view and link click counts",
          "A QR code for your page, ready to print or share",
        ],
      },
      {
        heading: "One link for all social media",
        body: [
          "Put your LinkinBio link in your Instagram bio, your YouTube channel description, your WhatsApp Business profile and your email signature. Whenever you change something, you update the page once and every place that links to it is up to date.",
          "People who tap your link see a clean page with big, easy buttons, so they reach the right place in one tap instead of searching for you on each app.",
        ],
      },
      {
        heading: "Free does not mean plain",
        body: [
          "Every template was designed to look good on a phone first. Pick a floating glass card, a colour banner with your photo on top, a bold outlined style or a quiet minimal page, and switch any time without losing your links.",
        ],
      },
    ],
    steps: [
      "Sign up free with Google or your email.",
      "Choose your username. Your link becomes linkinbio.codelove.in/u/yourname.",
      "Add your photo, a short bio and your links.",
      "Pick a template and copy your link into your bios.",
    ],
    faqs: [
      {
        question: "Is LinkinBio really free?",
        answer:
          "Yes. All current features are free during early access, and you do not need a credit card to sign up.",
      },
      {
        question: "How many links can I add?",
        answer: "As many as you like. There is no limit on links or section headers.",
      },
      {
        question: "Can I use one link for Instagram, YouTube and WhatsApp?",
        answer:
          "Yes. That is what a link in bio page is for. Add your LinkinBio link to each profile and keep all your other links on the page.",
      },
    ],
    related: ["link-in-bio-for-instagram", "linktree-alternative", "bio-link-maker"],
  },
  {
    slug: "link-in-bio-for-instagram",
    label: "Link in bio for Instagram",
    keyword: "link in bio for Instagram",
    alsoFor: [
      "Instagram bio link",
      "bio link for Instagram free",
      "multiple links in Instagram bio",
    ],
    title: "Link in Bio for Instagram: Multiple Links, Free",
    description:
      "Add multiple links to your Instagram bio with one free link in bio page. Step-by-step setup, tips for more taps and modern templates.",
    h1: "Link in bio for Instagram: share every link from one bio",
    intro:
      "Instagram lets you add links to your profile, but visitors still see a short list with no design, no order and no idea which one to tap. A link in bio page fixes that. You put one link in your Instagram bio, and it opens a page with all your links laid out as clear, tappable buttons.",
    sections: [
      {
        heading: "How to add your link in bio to Instagram",
        body: [
          "Open Instagram, go to your profile and tap Edit profile. Tap Links, then Add external link. Paste your LinkinBio address, give it a title such as \"My links\", and save. Your link now shows under your bio.",
          "After that, you never need to edit your Instagram profile again to change a link. Update your LinkinBio page and the change is live straight away.",
        ],
      },
      {
        heading: "Why one Instagram bio link works better than many",
        body: [
          "A single link with a clear call to action gets more taps than a crowded list. On your LinkinBio page you choose the order, add headers like \"Shop\" or \"Watch\", and make your most important link stand out with a subtle animation.",
        ],
        bullets: [
          "Put your newest post, product or video at the top",
          "Group links with headers so people find things fast",
          "Use your Instagram photo and colours so the page feels like you",
          "Check which links get tapped and move the winners up",
        ],
      },
      {
        heading: "Made for how Instagram users browse",
        body: [
          "Most people open your link inside the Instagram app on a phone. Every LinkinBio template is built for that small screen first, with large buttons, readable text and quick loading, so visitors do not bounce before they tap.",
        ],
      },
    ],
    steps: [
      "Create your free LinkinBio page and add your links.",
      "Copy your page link from the dashboard.",
      "In Instagram, open Edit profile, then Links, then Add external link.",
      "Paste the link, save, and tell your followers to tap the link in bio.",
    ],
    faqs: [
      {
        question: "How many links can I add to my Instagram bio?",
        answer:
          "Instagram shows a small number of links on your profile. With a link in bio page you add one link to Instagram and put as many links as you want on the page.",
      },
      {
        question: "Is a link in bio for Instagram free?",
        answer: "Yes, LinkinBio is free to use, with unlimited links and no credit card.",
      },
      {
        question: "Can I see how many people tap my Instagram bio link?",
        answer:
          "Yes. Your dashboard shows profile views and how many times each link was tapped.",
      },
    ],
    related: ["free-link-in-bio", "link-in-bio-with-analytics", "link-in-bio-for-youtube"],
  },
  {
    slug: "linktree-alternative",
    label: "Free Linktree alternative",
    keyword: "Linktree alternative",
    alsoFor: ["free Linktree alternative", "linktree free alternative India", "Linktree vs LinkinBio"],
    title: "Free Linktree Alternative with Modern Templates",
    description:
      "A free Linktree alternative by CodeLove: unlimited links, modern templates, background photos, embeds and click analytics, all free.",
    h1: "A free Linktree alternative that looks modern out of the box",
    intro:
      "Linktree made the link in bio idea popular, but many of the features people want sit behind a paid plan. LinkinBio is a free alternative from CodeLove. You get unlimited links, designed templates, your own background photo, media embeds and basic analytics without paying.",
    sections: [
      {
        heading: "What LinkinBio includes free",
        body: [
          "These features are all part of a free LinkinBio account today:",
        ],
        bullets: [
          "Unlimited links and section headers",
          "Templates with their own layout, button shape and font, not just a colour swap",
          "Custom background photos with dimming, blur and position controls",
          "YouTube and Spotify embeds that play on your page",
          "Profile views and per-link click counts",
          "A QR code for your page",
          "Sign in with Google or email, with your page synced across devices",
        ],
      },
      {
        heading: "Who switches to a Linktree alternative",
        body: [
          "Creators who want a page that looks designed without paying for a pro plan. Small businesses in India who mostly need WhatsApp, Google Maps and a menu link. Students and freelancers who want a clean portfolio link that is easy to share.",
        ],
      },
      {
        heading: "Moving over takes minutes",
        body: [
          "There is no import step to learn. Sign up, add the same links you have today, pick a template, and replace the old link in your Instagram, YouTube and WhatsApp bios with your new one.",
        ],
      },
    ],
    steps: [
      "Sign up free and pick your username.",
      "Copy your links over and add headers to group them.",
      "Choose a template or upload your own background photo.",
      "Swap the old link in your social bios for your LinkinBio link.",
    ],
    faqs: [
      {
        question: "Is LinkinBio a free alternative to Linktree?",
        answer:
          "Yes. LinkinBio is a free link in bio tool with unlimited links, templates, custom backgrounds, embeds and click analytics.",
      },
      {
        question: "Is LinkinBio made in India?",
        answer:
          "Yes. LinkinBio is built by CodeLove in India, with features that suit Indian creators and small businesses, such as WhatsApp order links.",
      },
      {
        question: "Can I keep my links if I switch?",
        answer:
          "Add the same links to LinkinBio, then update the link in your social bios. Your followers will see the new page right away.",
      },
    ],
    related: ["free-link-in-bio", "link-in-bio-india", "bio-link-maker"],
  },
  {
    slug: "whatsapp-link-in-bio",
    label: "WhatsApp link in bio",
    keyword: "WhatsApp link in bio",
    alsoFor: ["WhatsApp order link", "click to chat link in bio", "WhatsApp business link"],
    title: "WhatsApp Link in Bio: Chat and Order in One Tap",
    description:
      "Add a WhatsApp link in bio so customers can chat or order in one tap. How to make a click-to-chat link and where to put it.",
    h1: "WhatsApp link in bio: turn profile visits into chats",
    intro:
      "For many small businesses and freelancers, WhatsApp is where the sale actually happens. A WhatsApp link in your bio lets a visitor open a chat with you in one tap, without saving your number first. On a LinkinBio page you can put that chat button right next to your menu, prices and location.",
    sections: [
      {
        heading: "How to make a WhatsApp click-to-chat link",
        body: [
          "WhatsApp supports links in the form wa.me/ followed by your full phone number with the country code and no plus sign, spaces or dashes. For an Indian number that looks like wa.me/919876543210.",
          "You can add a ready-made message too. Add ?text= and your message after the number, so the chat opens with something like \"Hi, I would like to place an order\" already typed.",
        ],
      },
      {
        heading: "Where to put your WhatsApp link",
        body: [
          "Add it as the first button on your LinkinBio page and also as a WhatsApp social icon. Then share your LinkinBio link everywhere: your Instagram bio, Google Business profile, YouTube description and printed QR code on your shop counter.",
        ],
        bullets: [
          "Order on WhatsApp, as your top button",
          "Menu or price list, as a PDF or image link",
          "Your location on Google Maps",
          "Customer reviews and photos of your work",
        ],
      },
      {
        heading: "Know which button gets the chats",
        body: [
          "LinkinBio counts taps on every link, so you can see whether people go straight to WhatsApp or check your menu first, and arrange the page to match.",
        ],
      },
    ],
    steps: [
      "Build your wa.me link with your number and an optional message.",
      "Add it to your LinkinBio page as a link and as a WhatsApp icon.",
      "Add your menu, location and reviews below it.",
      "Share your LinkinBio link and print its QR code for your shop.",
    ],
    faqs: [
      {
        question: "What is a WhatsApp link in bio?",
        answer:
          "It is a link in your social media bio that opens a WhatsApp chat with you directly, so people can message you without saving your number.",
      },
      {
        question: "Does a WhatsApp link work for WhatsApp Business?",
        answer:
          "Yes. The same wa.me link format works for WhatsApp and WhatsApp Business numbers.",
      },
      {
        question: "Can I add a WhatsApp link and other links together?",
        answer:
          "Yes. A LinkinBio page holds your WhatsApp link along with your menu, maps location, shop and social profiles.",
      },
    ],
    related: ["link-in-bio-for-small-business", "link-in-bio-india", "free-link-in-bio"],
  },
  {
    slug: "link-in-bio-for-small-business",
    label: "Link in bio for small business",
    keyword: "link in bio for small business",
    alsoFor: ["small business bio link", "link in bio for shops", "link in bio for home business"],
    title: "Link in Bio for Small Business: Orders & Maps",
    description:
      "A free link in bio for small business: your WhatsApp order link, menu, Google Maps location, payments and reviews behind one link.",
    h1: "Link in bio for small business: everything a customer needs, one tap away",
    intro:
      "A customer who finds you on Instagram usually wants three things: what you sell, how much it costs and how to order. A link in bio page answers all three. LinkinBio gives your shop, home bakery, salon or studio a simple page with your order link, menu, location and reviews, free.",
    sections: [
      {
        heading: "Links every small business page should have",
        body: ["Start with these and add more as you grow:"],
        bullets: [
          "Order on WhatsApp, with a ready-typed message",
          "Menu, catalogue or price list",
          "Google Maps location and opening hours",
          "A way to pay, such as your UPI or payment page",
          "Customer reviews",
          "Current offers or new arrivals",
        ],
      },
      {
        heading: "Look professional without a website",
        body: [
          "You do not need to build or pay for a full website to look trustworthy. Add your logo as the profile photo, write one line about what you do, and pick a clean template. Your page is ready to share in minutes.",
          "Print the QR code from your dashboard on bills, packaging and your shop counter, so walk-in customers can find your menu and follow you too.",
        ],
      },
      {
        heading: "See what customers tap",
        body: [
          "The dashboard shows how many people visited your page and which links they tapped. If the price list gets the most taps, move it up. If nobody opens a link, replace it.",
        ],
      },
    ],
    steps: [
      "Sign up free and use your business name as your username.",
      "Add your logo, a one-line description and your order link.",
      "Add your menu, location, payment and review links.",
      "Share the link on Instagram, Google and WhatsApp, and print the QR code.",
    ],
    faqs: [
      {
        question: "Do I need a website if I have a link in bio page?",
        answer:
          "Many small businesses start with only a link in bio page. It holds your order link, menu, location and reviews, and you can add a website link later.",
      },
      {
        question: "Can I add my shop's location?",
        answer: "Yes. Add your Google Maps link as a button so customers can get directions in one tap.",
      },
      {
        question: "Is there a QR code for my page?",
        answer:
          "Yes. Your dashboard creates a QR code for your page that you can download and print.",
      },
    ],
    related: ["whatsapp-link-in-bio", "link-in-bio-india", "link-in-bio-with-analytics"],
  },
  {
    slug: "link-in-bio-india",
    label: "Link in bio India",
    keyword: "link in bio India",
    alsoFor: ["Indian link in bio tool", "link in bio for Indian creators", "bio link India free"],
    title: "Link in Bio India: Free Bio Link Made in India",
    description:
      "Free link in bio tool made in India by CodeLove. WhatsApp, UPI and Google Maps links, modern templates and analytics for Indian creators.",
    h1: "Link in bio, made in India for Indian creators and businesses",
    intro:
      "LinkinBio is built in India by CodeLove. It is free, fast on everyday phones and mobile data, and made for the way people in India actually share and sell: through Instagram, YouTube and WhatsApp.",
    sections: [
      {
        heading: "Built for how India shares",
        body: [
          "Indian customers often move from Instagram straight to a WhatsApp chat, then pay over UPI. A LinkinBio page lets you line those steps up in order, so a follower can go from your post to a chat to a payment without hunting for details.",
        ],
        bullets: [
          "WhatsApp chat and order links",
          "UPI or payment page links",
          "Google Maps location for your shop",
          "YouTube videos that play on your page",
          "Instagram, Telegram and Threads icons",
        ],
      },
      {
        heading: "Free, with nothing to pay in dollars",
        body: [
          "Many link in bio tools charge in US dollars for the features creators want. LinkinBio is free during early access, with no card needed, so students, home businesses and new creators can start today.",
        ],
      },
      {
        heading: "Light and quick on mobile data",
        body: [
          "Your page is a lightweight web page that loads quickly even on a slower connection, and it opens fine inside the Instagram and WhatsApp in-app browsers.",
        ],
      },
    ],
    steps: [
      "Sign up free with Google or email.",
      "Add your WhatsApp, UPI, Maps and social links.",
      "Pick a template that matches your brand.",
      "Share your link in every bio and on printed QR codes.",
    ],
    faqs: [
      {
        question: "Is LinkinBio an Indian company?",
        answer: "LinkinBio is built in India by CodeLove (codelove.in), founded by Gowtham.",
      },
      {
        question: "Can I add a UPI payment link?",
        answer:
          "Yes. Add any payment page or UPI link as a button on your page, alongside your WhatsApp and shop links.",
      },
      {
        question: "Does it cost anything?",
        answer: "No. LinkinBio is free during early access and needs no credit card.",
      },
    ],
    related: ["whatsapp-link-in-bio", "linktree-alternative", "link-in-bio-for-small-business"],
  },
  {
    slug: "bio-link-maker",
    label: "Bio link maker",
    keyword: "bio link maker",
    alsoFor: ["link in bio page builder", "link in bio website", "bio page maker"],
    title: "Bio Link Maker: Make a Link in Bio Page Free",
    description:
      "A free bio link maker and link in bio page builder. Add your photo, links and socials, pick a template, and share your link and QR code.",
    h1: "Bio link maker: build a link in bio page in two minutes",
    intro:
      "LinkinBio is a bio link maker that does the design for you. You bring your photo, a short bio and your links. Pick a template and you get a finished page with its own link and QR code, ready to share.",
    sections: [
      {
        heading: "A page builder without the fiddly parts",
        body: [
          "There are no blocks to drag around and no code to write. Add links in a list, reorder them by dragging, and see every change in a live phone preview next to the editor.",
        ],
        bullets: [
          "Drag-and-drop link ordering",
          "Section headers to split your page into groups",
          "Icons for every link",
          "Optional pulse, bounce or wobble animation for your top link",
          "Live preview while you edit",
        ],
      },
      {
        heading: "Templates with real layouts",
        body: [
          "Each template has its own layout, button shape, shadow and font. Choose a floating glass card, a cover banner with your photo, a bold outlined pop style, an editorial serif or a developer terminal look. You can also use your own background photo.",
        ],
      },
      {
        heading: "Your link in bio website, without a website",
        body: [
          "Your page lives at linkinbio.codelove.in/u/yourname. It works like a small personal website you can share anywhere, with SEO title and description settings so it shows the right text when shared.",
        ],
      },
    ],
    steps: [
      "Sign up free and choose your username.",
      "Add your photo, name and bio.",
      "Add and order your links, then pick a template.",
      "Copy your link or download the QR code.",
    ],
    faqs: [
      {
        question: "What is a bio link maker?",
        answer:
          "It is a tool that builds a single web page holding all your links, so you can share one link in your social media bios.",
      },
      {
        question: "Do I need design or coding skills?",
        answer: "No. Pick a template, add your links, and the page is designed for you.",
      },
      {
        question: "Can I change my template later?",
        answer: "Yes. Switch templates any time and your links stay as they are.",
      },
    ],
    related: ["free-link-in-bio", "linktree-alternative", "link-in-bio-for-youtube"],
  },
  {
    slug: "link-in-bio-with-analytics",
    label: "Link in bio with analytics",
    keyword: "link in bio with analytics",
    alsoFor: ["link in bio click tracking", "bio link analytics", "link click counter"],
    title: "Link in Bio with Analytics: Views and Clicks Free",
    description:
      "A free link in bio with analytics. Track profile views and clicks on every link, see what your audience taps, and get more clicks.",
    h1: "Link in bio with analytics: know what your audience taps",
    intro:
      "A link in bio page is more useful when you can see how it performs. LinkinBio counts how many people view your page and how many times each link is tapped, so you can stop guessing and put your best links first.",
    sections: [
      {
        heading: "What LinkinBio tracks",
        body: [
          "Your dashboard shows the numbers that help you decide what to change:",
        ],
        bullets: [
          "Total profile views, with a views chart",
          "Total link clicks",
          "Clicks for each individual link, shown next to it in your links list",
        ],
      },
      {
        heading: "Use the numbers to get more clicks",
        body: [
          "Look at which links get the most taps and move them to the top. Rename links that nobody taps, or remove them. Add a short animation to the one link you most want people to open, then check the next week whether its clicks went up.",
        ],
      },
      {
        heading: "Nothing extra for your visitors to do",
        body: [
          "Visitors do not need an account or an app. Views and clicks are counted automatically when people open your page and tap your links.",
        ],
      },
    ],
    steps: [
      "Create your free page and share your link.",
      "Open the dashboard to see views and clicks.",
      "Move your most-tapped links to the top.",
      "Test a new order or title and compare the next week.",
    ],
    faqs: [
      {
        question: "Is link in bio analytics free?",
        answer: "Yes. Profile views and link click counts are included on free accounts.",
      },
      {
        question: "Can I see clicks for each link?",
        answer: "Yes. Your links list shows how many times each link was tapped.",
      },
      {
        question: "Do my visitors need an account?",
        answer: "No. Anyone can open your page, and views and clicks are counted automatically.",
      },
    ],
    related: ["link-in-bio-for-instagram", "link-in-bio-for-small-business", "free-link-in-bio"],
  },
  {
    slug: "link-in-bio-for-youtube",
    label: "Link in bio for YouTube",
    keyword: "link in bio for YouTube",
    alsoFor: ["YouTube creator link in bio", "YouTube channel links page", "link in bio for creators"],
    title: "Link in Bio for YouTube: Videos, Gear, Socials",
    description:
      "A free link in bio for YouTube creators. Play your latest video on your page and link your gear, sponsors and socials from one link.",
    h1: "Link in bio for YouTube creators",
    intro:
      "YouTube viewers who want more from you need one place to go. A LinkinBio page holds your latest video, your other socials, gear list, sponsor codes and business email. Put the link in your channel header, video descriptions and pinned comments.",
    sections: [
      {
        heading: "Play your latest video on your page",
        body: [
          "Paste a YouTube video link and LinkinBio shows it as a playable video right on your page. Fans from Instagram or X can watch without leaving, then tap through to subscribe.",
        ],
      },
      {
        heading: "Links YouTube creators usually add",
        body: ["A simple order that works well for most channels:"],
        bullets: [
          "Latest video, embedded at the top",
          "Subscribe link to your channel",
          "Gear or setup list with affiliate links",
          "Sponsor codes and offers",
          "Instagram, X, Threads and Telegram icons",
          "Business email for brand deals",
        ],
      },
      {
        heading: "One link for your channel, Shorts and other apps",
        body: [
          "Use the same LinkinBio link in your channel links, Shorts descriptions and Instagram bio. When you post a new video, update the top link once and every place points to it.",
        ],
      },
    ],
    steps: [
      "Sign up free and pick your channel name as username.",
      "Paste your latest video link so it plays on your page.",
      "Add your gear, sponsor and social links.",
      "Put your LinkinBio link in your channel header and descriptions.",
    ],
    faqs: [
      {
        question: "Can I embed YouTube videos on my link in bio page?",
        answer: "Yes. Paste any YouTube video link and it plays directly on your page.",
      },
      {
        question: "Can I add Spotify too?",
        answer: "Yes. Spotify track, album and playlist links also play on your page.",
      },
      {
        question: "Is it free for creators?",
        answer: "Yes. LinkinBio is free with unlimited links and embeds.",
      },
    ],
    related: ["link-in-bio-for-instagram", "bio-link-maker", "link-in-bio-with-analytics"],
  },
  {
    slug: "link-in-bio-for-tiktok",
    label: "Link in bio for TikTok",
    keyword: "link in bio for TikTok",
    alsoFor: ["TikTok bio link", "TikTok link in bio free", "how to add link in TikTok bio"],
    title: "Link in Bio for TikTok: One Link for Everything",
    description:
      "A free link in bio for TikTok: one bio link that opens your YouTube, Instagram, shop and WhatsApp. How to add it and what to put on it.",
    h1: "Link in bio for TikTok: send viewers everywhere from one link",
    intro:
      "TikTok gives your profile room for a single website link, and some accounts do not see the field until they switch to a business account. That one link is precious. Point it at a LinkinBio page and a viewer who liked your video can reach your YouTube channel, Instagram, shop or WhatsApp in one more tap.",
    sections: [
      {
        heading: "How to add a link to your TikTok bio",
        body: [
          "Open TikTok, go to your profile and tap Edit profile. If you see a Website field, paste your LinkinBio address (linkinbio.codelove.in/u/yourname) and save. It shows as a tappable link under your bio.",
          "If there is no Website field, TikTok has not enabled it for your account yet. Switching to a free business account in Settings usually adds it. Until then, write your link in your bio text and say \"link in bio\" in your videos so viewers know where to look.",
        ],
      },
      {
        heading: "What TikTok creators put on their page",
        body: [
          "Short videos make people curious. Your page should answer \"where can I see more?\" in the first screen:",
        ],
        bullets: [
          "Your YouTube channel, with your latest long video playing on the page",
          "Instagram and Threads, as social icons along the top",
          "The product, outfit or tool from your latest video",
          "A WhatsApp or email link for collabs and brand deals",
          "A TikTok icon, so visitors who found you elsewhere can follow you there",
        ],
      },
      {
        heading: "Keep the page in step with your videos",
        body: [
          "When a video takes off, move the link it mentions to the top of your page and give it a short animation so it stands out. Your TikTok bio never changes, only the page behind it, so there is nothing to re-edit on TikTok.",
          "Check your dashboard the day after a big video. The click count next to each link shows what those new viewers actually opened.",
        ],
      },
    ],
    steps: [
      "Sign up free and pick a username that matches your TikTok handle.",
      "Add your YouTube video, social icons and the links from your recent videos.",
      "Pick a template and copy your page link.",
      "Paste it in the Website field under Edit profile on TikTok.",
    ],
    faqs: [
      {
        question: "Why can't I add a link to my TikTok bio?",
        answer:
          "TikTok only shows the Website field to some accounts. Switching to a free business account in your TikTok settings usually adds it.",
      },
      {
        question: "Can I add a TikTok icon to my LinkinBio page?",
        answer:
          "Yes. TikTok is one of the built-in social icons, along with Instagram, YouTube, WhatsApp, Telegram and more.",
      },
      {
        question: "Can TikTok videos play on my page?",
        answer:
          "Not today. YouTube and Spotify links play on your page; a TikTok link shows as a normal button that opens TikTok.",
      },
      {
        question: "Is it free?",
        answer: "Yes. LinkinBio is free with unlimited links and no credit card.",
      },
    ],
    related: ["link-in-bio-for-influencers", "link-in-bio-for-youtube", "link-in-bio-for-instagram"],
  },
  {
    slug: "link-in-bio-for-musicians",
    label: "Link in bio for musicians",
    keyword: "link in bio for musicians",
    alsoFor: ["musician link in bio", "Spotify link in bio", "link in bio for singers and bands"],
    title: "Link in Bio for Musicians: Spotify on Your Page",
    description:
      "A free link in bio for musicians, singers and bands. Spotify tracks and YouTube videos play on your page, next to shows, merch and booking.",
    h1: "Link in bio for musicians: let fans hear you first",
    intro:
      "A fan who taps your bio link wants to hear you, not read a list. On a LinkinBio page, a Spotify track, album or playlist link becomes a player right on the page, and a YouTube link becomes a video. Below it you add your shows, merch, music classes and booking contact, all free.",
    sections: [
      {
        heading: "Music that plays on the page",
        body: [
          "Paste a link from open.spotify.com for a track, album, playlist or artist, and LinkinBio shows the Spotify player on your page. A YouTube video link plays the same way. Fans can listen without leaving, then follow you on the app they prefer.",
          "A link to the Spotify or YouTube home page, or to any other site, stays a normal button, so you can still link Apple Music, JioSaavn, SoundCloud or Bandcamp.",
        ],
      },
      {
        heading: "A layout that works for most artists",
        body: ["Group your links with section headers so fans find things fast:"],
        bullets: [
          "Listen: your newest release as a Spotify player, then other streaming links",
          "Watch: your latest music video or live session",
          "Shows: upcoming gig dates or a ticket link",
          "Learn: music classes or online lessons, if you teach",
          "Book me: WhatsApp or email for events and collaborations",
          "Merch or a support page",
        ],
      },
      {
        heading: "Make release day easy",
        body: [
          "On release day, put the new track at the top and add a pulse or bounce animation so it is the first thing fans see. Upload a background photo from your cover art so the page matches the release, and switch it back afterwards.",
          "Print the QR code from your dashboard on posters and gig flyers so people in the crowd can find your music before they forget your name.",
        ],
      },
    ],
    steps: [
      "Sign up free and use your artist or band name as your username.",
      "Paste your newest Spotify or YouTube link so it plays on your page.",
      "Add section headers for Listen, Shows and Book me, then your links.",
      "Put your link in your Instagram, YouTube and Spotify profiles, and on posters as a QR code.",
    ],
    faqs: [
      {
        question: "Can Spotify songs play on my link in bio page?",
        answer:
          "Yes. Spotify track, album, playlist and artist links from open.spotify.com show as a Spotify player on your page.",
      },
      {
        question: "Can I link other music apps?",
        answer:
          "Yes. Any link works as a button, so you can add Apple Music, JioSaavn, SoundCloud, Bandcamp or your own site.",
      },
      {
        question: "Can I see which song link fans tap most?",
        answer: "Yes. The dashboard shows a click count next to each link and your total page views.",
      },
      {
        question: "Does it cost anything for bands?",
        answer: "No. LinkinBio is free for everyone, including bands and labels, during early access.",
      },
    ],
    related: ["link-in-bio-for-youtube", "link-in-bio-qr-code", "link-in-bio-for-influencers"],
  },
  {
    slug: "link-in-bio-qr-code",
    label: "Link in bio QR code",
    keyword: "link in bio QR code",
    alsoFor: ["QR code for all my links", "QR code for Instagram and WhatsApp", "bio link QR code free"],
    title: "Link in Bio QR Code: Free QR for Your Links Page",
    description:
      "Get a free link in bio QR code: one scan opens a page with your WhatsApp, Instagram, menu and payment links. Download it and print it anywhere.",
    h1: "Link in bio QR code: one scan for all your links",
    intro:
      "A normal QR code opens one thing. A link in bio QR code opens your LinkinBio page, which holds everything: WhatsApp, Instagram, your menu, location, payment link and reviews. LinkinBio makes the QR code for you, free, and because it points at your page, you can change your links later without reprinting it.",
    sections: [
      {
        heading: "Where to find your QR code",
        body: [
          "After you pick a username, open Profile in your dashboard. Next to your page link there is a QR code button. Tap it to see your code, then use Download to save it as an image you can print or share.",
          "The code holds your page address, linkinbio.codelove.in/u/yourname. Anyone who scans it with a phone camera lands on your page.",
        ],
      },
      {
        heading: "Why a QR code for a links page beats one for a single link",
        body: [
          "Printed things last for months. If your QR code opens one Instagram post or one price list, it goes out of date. A QR code that opens your link in bio page stays useful, because you update the page, not the code.",
        ],
        bullets: [
          "Change your menu or offer without reprinting",
          "Give people a choice: chat, follow, pay or get directions",
          "See how many people visited, and which links they tapped",
        ],
      },
      {
        heading: "Good places to print it",
        body: [
          "Shop counters and billing desks, product packaging and thank-you cards, visiting cards, event standees, posters and gig flyers, restaurant tables and the last slide of a talk. Add a short line next to it, such as \"Scan to order on WhatsApp\", so people know why they should scan.",
          "Print it at least 2 to 3 cm wide on a plain light background, and test it with a couple of phones before printing a large batch.",
        ],
      },
    ],
    steps: [
      "Create your free page and add your links.",
      "Open Profile in the dashboard and tap the QR code button next to your link.",
      "Download the QR code image.",
      "Print it with a short call to action, and scan it once to test.",
    ],
    faqs: [
      {
        question: "Is the QR code free?",
        answer: "Yes. Every LinkinBio page gets a QR code at no cost, and there is no limit on scans.",
      },
      {
        question: "If I change my links, do I need a new QR code?",
        answer:
          "No. The code opens your page, so changes to your links show up for everyone who scans it. Only changing your username changes the address.",
      },
      {
        question: "Can I see how many people scanned it?",
        answer:
          "Scans are counted as page views in your dashboard, together with visits from your social bios.",
      },
      {
        question: "Can I put my WhatsApp in the QR code?",
        answer:
          "Yes. Add your wa.me link to your page as a button and a WhatsApp icon. People who scan see it straight away.",
      },
    ],
    related: ["link-in-bio-for-small-business", "whatsapp-link-in-bio", "link-in-bio-for-musicians"],
  },
  {
    slug: "link-in-bio-for-freelancers",
    label: "Link in bio for freelancers",
    keyword: "link in bio for freelancers",
    alsoFor: ["portfolio link in bio", "freelancer portfolio link", "one link for portfolio and resume"],
    title: "Link in Bio for Freelancers and Portfolios",
    description:
      "A free link in bio for freelancers: portfolio, résumé, LinkedIn, past work and a book-a-call link on one page you can send to any client.",
    h1: "Link in bio for freelancers: your portfolio in one link",
    intro:
      "Clients rarely open five attachments. Designers, writers, editors, photographers and developers who freelance need one link that shows their best work, how to hire them and proof that they are good. A LinkinBio page does that for free, and it looks finished even if you never built a portfolio website.",
    sections: [
      {
        heading: "What to put on a freelancer page",
        body: [
          "Order your links the way a client thinks: what do you do, can I see it, how do I hire you?",
        ],
        bullets: [
          "A one-line bio that names your service and who it is for",
          "Portfolio links: Behance, Dribbble, a Google Drive folder, GitHub or case studies",
          "Your résumé as a PDF link",
          "LinkedIn and other professional profiles as icons",
          "A \"Book a call\" or WhatsApp link for new enquiries",
          "Client reviews or a testimonial post",
        ],
      },
      {
        heading: "Look professional in every message",
        body: [
          "Pick a quiet template, use a clear photo or your logo, and keep link titles short and specific: \"Logo projects 2026\" works better than \"My work\". Add section headers such as Work, About and Hire me so the page reads like a small portfolio.",
          "Send the same link in proposals, cold emails, your email signature and your Instagram or X bio. When you finish a new project, add it at the top and every place that links to your page shows it.",
        ],
      },
      {
        heading: "Know when a client looked",
        body: [
          "Your dashboard shows page views and clicks on each link. If you sent a proposal in the morning and your portfolio link gets taps that afternoon, it is a good moment to follow up.",
        ],
      },
    ],
    steps: [
      "Sign up free and use your name or studio name as your username.",
      "Write a one-line bio that says what you do and for whom.",
      "Add your portfolio, résumé, LinkedIn and a book-a-call link under clear headers.",
      "Use the link in proposals, your email signature and your social bios.",
    ],
    faqs: [
      {
        question: "Can a link in bio page replace a portfolio website?",
        answer:
          "For many freelancers it is enough to start: it links to your best work, résumé and contact. If you later want a multi-section site, CodeLove MiniSites is free too.",
      },
      {
        question: "Can I link a PDF résumé?",
        answer:
          "Yes. Upload your PDF to Google Drive or any file host, set it to view-only for anyone with the link, and add that link as a button.",
      },
      {
        question: "Can I set the title Google shows for my page?",
        answer:
          "Yes. Settings has a meta title and description for your page, used when it appears in search results and link previews.",
      },
      {
        question: "Is it free?",
        answer: "Yes, with unlimited links and no credit card.",
      },
    ],
    related: ["link-in-bio-for-students", "bio-link-maker", "link-in-bio-with-analytics"],
  },
  {
    slug: "link-in-bio-for-influencers",
    label: "Link in bio for influencers",
    keyword: "link in bio for influencers",
    alsoFor: ["influencer link in bio", "link in bio for brand collabs", "affiliate links in bio"],
    title: "Link in Bio for Influencers: Collabs and Picks",
    description:
      "A free link in bio for influencers: brand collabs, affiliate picks, discount codes, your latest reel and a contact for brands, on one page.",
    h1: "Link in bio for influencers: one page for collabs, picks and brands",
    intro:
      "Every post you make sends people to the same place: your bio link. For an influencer that link has two audiences. Followers want the products, codes and content you mention. Brands want to see who you are and how to reach you. A LinkinBio page serves both from one link, free.",
    sections: [
      {
        heading: "Links that work for followers",
        body: [
          "Keep the top of the page for what you posted this week. Followers arrive from a specific reel or story, so the link they are looking for should be the first button they see.",
        ],
        bullets: [
          "Current collab or campaign link, at the top with a short animation",
          "Affiliate picks, grouped under a header like \"My picks\"",
          "Discount codes written into the link title, such as \"10% off with AARU10\"",
          "Your latest YouTube video playing on the page",
        ],
      },
      {
        heading: "A section for brands",
        body: [
          "Add a header called \"Work with me\" lower on the page. Under it, link your media kit as a PDF, a few past collaborations and a business email or WhatsApp link. A brand manager who checks your profile can then contact you without searching.",
          "Set your page's meta title and description in Settings so the link preview looks tidy when you send it in a pitch email.",
        ],
      },
      {
        heading: "Show results with real numbers",
        body: [
          "Your dashboard counts page views and the clicks on each link. After a campaign, note how many taps the brand's link got and share that number in your report. It is a simple, honest result brands appreciate.",
          "Remember to label paid partnerships and affiliate links the way your platform and local rules ask, both in your posts and in your link titles.",
        ],
      },
    ],
    steps: [
      "Sign up free and pick a username that matches your handle.",
      "Add your current collab, affiliate picks and discount codes at the top.",
      "Add a Work with me section with your media kit and business contact.",
      "Paste your link in your Instagram, YouTube and TikTok bios.",
    ],
    faqs: [
      {
        question: "Can I add affiliate links?",
        answer:
          "Yes. Any link can be a button. Group affiliate links under a header and label them clearly as affiliate links.",
      },
      {
        question: "Can I see how many clicks a brand link got?",
        answer: "Yes. Each link shows its own click count in your dashboard.",
      },
      {
        question: "Does LinkinBio take a cut of my earnings?",
        answer: "No. LinkinBio is free and does not handle payments or take commission on your links.",
      },
      {
        question: "Can I change the collab link every week?",
        answer: "Yes. Edit or reorder links any time and the change is live as soon as you save.",
      },
    ],
    related: ["link-in-bio-for-instagram", "link-in-bio-for-tiktok", "link-in-bio-with-analytics"],
  },
  {
    slug: "link-in-bio-for-students",
    label: "Link in bio for students",
    keyword: "link in bio for students",
    alsoFor: ["student portfolio link", "link in bio for developers", "GitHub and resume in one link"],
    title: "Link in Bio for Students: Résumé and GitHub",
    description:
      "A free link in bio for students and developers: GitHub, projects, résumé and LinkedIn on one link for placements, internships and hackathons.",
    h1: "Link in bio for students: résumé, projects and GitHub in one link",
    intro:
      "Placement forms, internship applications, hackathon sign-ups and LinkedIn messages all ask for links. Instead of pasting four of them every time, students can share one LinkinBio page with their résumé, GitHub, projects and LinkedIn. It is free, it takes a few minutes, and there is a developer-style template that suits a tech profile.",
    sections: [
      {
        heading: "What recruiters look for",
        body: [
          "A recruiter spends very little time on each profile. Make the important things one tap away:",
        ],
        bullets: [
          "Your résumé as a PDF link, at the top",
          "GitHub and LinkedIn as social icons",
          "Two or three projects with a live demo or repository link each",
          "Certificates, hackathon results or a published article",
          "An email link for interview calls",
        ],
      },
      {
        heading: "Make projects easy to understand",
        body: [
          "Give each project link a title that says what it does, such as \"Expense tracker app (React)\" rather than \"Project 1\". Use section headers like Projects, Achievements and Contact so the page reads like a short portfolio.",
          "Choose the terminal-style or a minimal template for a clean, technical look, or pick a colourful one if you are applying for design or media roles.",
        ],
      },
      {
        heading: "One link for every application",
        body: [
          "Put your LinkinBio link on your résumé header, in your LinkedIn featured section, your GitHub profile README and your email signature. When you finish a new project or update your résumé, change the page once and every application points to the newest version.",
        ],
      },
    ],
    steps: [
      "Sign up free with Google and use your name as your username.",
      "Add your résumé link, then GitHub and LinkedIn as social icons.",
      "Add your best projects under a Projects header.",
      "Put the link on your résumé and in every application form.",
    ],
    faqs: [
      {
        question: "Is LinkinBio free for students?",
        answer: "Yes. It is free for everyone, with no credit card needed.",
      },
      {
        question: "Can I add GitHub and LinkedIn icons?",
        answer: "Yes. GitHub and LinkedIn are built-in social icons, along with X, Telegram and others.",
      },
      {
        question: "How do I share my résumé?",
        answer:
          "Upload the PDF to Google Drive, set it to view for anyone with the link, and add that link as a button on your page.",
      },
      {
        question: "Can I use it on my printed résumé?",
        answer:
          "Yes. Print your short page link, or the QR code from your dashboard, so an interviewer can open your projects from paper.",
      },
    ],
    related: ["link-in-bio-for-freelancers", "bio-link-maker", "link-in-bio-qr-code"],
  },
];

export function getLandingPage(slug: string) {
  return LANDING_PAGES.find((p) => p.slug === slug);
}
