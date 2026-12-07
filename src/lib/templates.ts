/** Ready-made page templates.
 *
 *  A theme only sets colours. A template is a complete design: theme, mobile
 *  layout, desktop layout, font, button style, avatar shape and background
 *  effect, picked to work together for one kind of page. Applying a template
 *  never touches the user's name, photo, bio or links, except that an empty
 *  page can be filled with the template's starter links. */

import { getTheme } from "./themes";
import type { AppData, LinkItem, ProfileData, SocialLinks } from "./types";

export type TemplateCategory =
  | "Creators"
  | "Business"
  | "Professional"
  | "Music & Art"
  | "Personal";

export interface TemplateDesign {
  mobileLayout: NonNullable<ProfileData["mobileLayout"]>;
  desktopLayout: NonNullable<ProfileData["desktopLayout"]>;
  /** "" keeps the theme's own font. */
  fontFamily: string;
  buttonShape?: ProfileData["buttonShape"];
  buttonStyle: NonNullable<ProfileData["buttonStyle"]>;
  avatarShape: NonNullable<ProfileData["avatarShape"]>;
  backgroundStyle: NonNullable<ProfileData["backgroundStyle"]>;
  accentColor?: string;
  cardColumns?: 1 | 2;
}

export interface TemplateSample {
  displayName: string;
  username: string;
  bio: string;
  location: string;
  links: Omit<LinkItem, "id">[];
  socials: SocialLinks;
}

export interface PageTemplate {
  id: string;
  name: string;
  category: TemplateCategory;
  /** Who it is for, one line. Shown on the card and the public page. */
  bestFor: string;
  description: string;
  themeId: string;
  design: TemplateDesign;
  sample: TemplateSample;
}

export const TEMPLATE_CATEGORIES: TemplateCategory[] = [
  "Creators",
  "Business",
  "Professional",
  "Music & Art",
  "Personal",
];

export const TEMPLATES: PageTemplate[] = [
  {
    id: "creator-studio",
    name: "Creator Studio",
    category: "Creators",
    bestFor: "YouTubers and vloggers",
    description:
      "Glass card on a deep indigo glow with a sticky profile beside your links on desktop. Put your newest video first.",
    themeId: "midnight",
    design: {
      mobileLayout: "stack",
      desktopLayout: "split",
      fontFamily: "",
      buttonStyle: "default",
      avatarShape: "circle",
      backgroundStyle: "bubbles",
    },
    sample: {
      displayName: "Zara Khan",
      username: "zaratravels",
      bio: "Travel creator · New vlog every Friday ✈️",
      location: "Chennai, India",
      links: [
        { title: "Watch the latest vlog", url: "https://youtube.com", icon: "Youtube" },
        { title: "My travel gear list", url: "https://example.com/gear", icon: "Backpack" },
        { title: "Brand collaborations", url: "https://example.com/collab", icon: "Handshake" },
        { title: "Join my newsletter", url: "https://example.com/news", icon: "Mail" },
        { title: "Lightroom presets", url: "https://example.com/presets", icon: "Camera" },
      ],
      socials: { instagram: "https://instagram.com", youtube: "https://youtube.com", telegram: "https://t.me" },
    },
  },
  {
    id: "insta-influencer",
    name: "Insta Influencer",
    category: "Creators",
    bestFor: "Instagram creators and influencers",
    description:
      "Instagram-style gradient banner, a big featured card for your top link and app-style tiles for the rest.",
    themeId: "insta-glow",
    design: {
      mobileLayout: "showcase",
      desktopLayout: "spotlight-desktop",
      fontFamily: "",
      buttonStyle: "default",
      avatarShape: "circle",
      backgroundStyle: "solid",
    },
    sample: {
      displayName: "Diya Sharma",
      username: "diyastyles",
      bio: "Fashion · Beauty · Daily outfit ideas 💄",
      location: "Mumbai",
      links: [
        { title: "Shop my looks", url: "https://example.com/shop", icon: "ShoppingBag" },
        { title: "Skincare routine", url: "https://example.com/skin", icon: "Sparkles" },
        { title: "Discount codes", url: "https://example.com/codes", icon: "Tag" },
        { title: "Work with me", url: "https://example.com/collab", icon: "Mail" },
        { title: "Latest reel", url: "https://instagram.com", icon: "Instagram" },
      ],
      socials: { instagram: "https://instagram.com", youtube: "https://youtube.com", threads: "https://threads.net" },
    },
  },
  {
    id: "gamer-stream",
    name: "Gamer & Streamer",
    category: "Creators",
    bestFor: "Gamers, streamers and esports teams",
    description:
      "Electric yellow on a tactical grid. Three quick-launch tiles on top for your stream, Discord and clips.",
    themeId: "cyberpunk",
    design: {
      mobileLayout: "icon-strip",
      desktopLayout: "spotlight-desktop",
      fontFamily: "",
      buttonStyle: "default",
      avatarShape: "rounded",
      backgroundStyle: "solid",
    },
    sample: {
      displayName: "Ravi Plays",
      username: "raviplays",
      bio: "BGMI & Valorant · Live every night 9 PM 🎮",
      location: "Hyderabad",
      links: [
        { title: "Live now", url: "https://youtube.com", icon: "Youtube" },
        { title: "Discord", url: "https://discord.com", icon: "MessageCircle" },
        { title: "Clips", url: "https://example.com/clips", icon: "Clapperboard" },
        { title: "My setup & gear", url: "https://example.com/setup", icon: "Gamepad2" },
        { title: "Support the stream", url: "https://example.com/support", icon: "Heart" },
      ],
      socials: { youtube: "https://youtube.com", instagram: "https://instagram.com", x: "https://x.com" },
    },
  },
  {
    id: "podcast-show",
    name: "Podcast",
    category: "Creators",
    bestFor: "Podcasters and talk shows",
    description:
      "Regal violet banner with an editorial masthead on desktop. Lead with the newest episode.",
    themeId: "royal",
    design: {
      mobileLayout: "showcase",
      desktopLayout: "magazine",
      fontFamily: "",
      buttonStyle: "default",
      avatarShape: "rounded",
      backgroundStyle: "solid",
    },
    sample: {
      displayName: "The Chai Talks",
      username: "chaitalks",
      bio: "Weekly conversations with founders and makers ☕",
      location: "Bengaluru",
      links: [
        { title: "Latest episode", url: "https://spotify.com", icon: "Mic" },
        { title: "Spotify", url: "https://spotify.com", icon: "Headphones" },
        { title: "Apple Podcasts", url: "https://podcasts.apple.com", icon: "AudioLines" },
        { title: "Be a guest", url: "https://example.com/guest", icon: "UserPlus" },
        { title: "Sponsor the show", url: "https://example.com/sponsor", icon: "Handshake" },
      ],
      socials: { youtube: "https://youtube.com", instagram: "https://instagram.com", linkedin: "https://linkedin.com" },
    },
  },
  {
    id: "local-shop",
    name: "Local Shop",
    category: "Business",
    bestFor: "Shops that take orders on WhatsApp",
    description:
      "Warm saffron buttons with WhatsApp ordering first, then the price list, location and timings.",
    themeId: "saffron",
    design: {
      mobileLayout: "stack",
      desktopLayout: "top-bar",
      fontFamily: "",
      buttonStyle: "default",
      avatarShape: "rounded",
      backgroundStyle: "solid",
    },
    sample: {
      displayName: "Lakshmi Sweets",
      username: "lakshmisweets",
      bio: "Fresh sweets & snacks since 1998 · Home delivery",
      location: "Madurai",
      links: [
        { title: "Order on WhatsApp", url: "https://wa.me/910000000000", icon: "WhatsApp" },
        { title: "Price list", url: "https://example.com/menu", icon: "FileText" },
        { title: "Find our shop", url: "https://maps.google.com", icon: "MapPin" },
        { title: "Shop timings", url: "https://example.com/hours", icon: "Clock" },
        { title: "Festival offers", url: "https://example.com/offers", icon: "Gift" },
      ],
      socials: { whatsapp: "https://wa.me/910000000000", instagram: "https://instagram.com", facebook: "https://facebook.com" },
    },
  },
  {
    id: "cafe-menu",
    name: "Cafe & Restaurant",
    category: "Business",
    bestFor: "Cafes, restaurants and cloud kitchens",
    description:
      "Coffee-house browns, a numbered menu-style list on mobile and a magazine masthead on desktop.",
    themeId: "mocha",
    design: {
      mobileLayout: "list-minimal",
      desktopLayout: "magazine",
      fontFamily: "",
      buttonStyle: "default",
      avatarShape: "circle",
      backgroundStyle: "solid",
    },
    sample: {
      displayName: "Brew & Bake",
      username: "brewbake",
      bio: "Specialty coffee · Fresh bakes · Open 8 AM – 11 PM",
      location: "Coimbatore",
      links: [
        { title: "View our menu", url: "https://example.com/menu", icon: "UtensilsCrossed" },
        { title: "Order on Swiggy", url: "https://swiggy.com", icon: "Bike" },
        { title: "Order on Zomato", url: "https://zomato.com", icon: "ShoppingBag" },
        { title: "Reserve a table", url: "https://example.com/book", icon: "CalendarCheck" },
        { title: "Directions", url: "https://maps.google.com", icon: "MapPin" },
      ],
      socials: { instagram: "https://instagram.com", whatsapp: "https://wa.me/910000000000" },
    },
  },
  {
    id: "online-store",
    name: "Online Store",
    category: "Business",
    bestFor: "D2C brands and Instagram shops",
    description:
      "Soft peach with a featured product card and tile grid. Bento grid on desktop so every product gets room.",
    themeId: "peach",
    design: {
      mobileLayout: "showcase",
      desktopLayout: "bento",
      fontFamily: "",
      buttonStyle: "default",
      avatarShape: "rounded",
      backgroundStyle: "solid",
    },
    sample: {
      displayName: "Mitti Studio",
      username: "mittistudio",
      bio: "Handmade pottery · Ships across India 🏺",
      location: "Pondicherry",
      links: [
        { title: "New collection", url: "https://example.com/new", icon: "Sparkles" },
        { title: "Best sellers", url: "https://example.com/best", icon: "Star" },
        { title: "Gift sets", url: "https://example.com/gifts", icon: "Gift" },
        { title: "Bulk orders", url: "https://example.com/bulk", icon: "Package" },
        { title: "Track my order", url: "https://example.com/track", icon: "Truck" },
      ],
      socials: { instagram: "https://instagram.com", whatsapp: "https://wa.me/910000000000", facebook: "https://facebook.com" },
    },
  },
  {
    id: "beauty-salon",
    name: "Beauty & Salon",
    category: "Business",
    bestFor: "Salons, makeup artists and spas",
    description:
      "Blush champagne glass card with capsule buttons and a booking link up top.",
    themeId: "rose-gold",
    design: {
      mobileLayout: "pills",
      desktopLayout: "floating-split",
      fontFamily: "",
      buttonStyle: "default",
      avatarShape: "circle",
      backgroundStyle: "solid",
    },
    sample: {
      displayName: "Glow by Anu",
      username: "glowbyanu",
      bio: "Bridal makeup · Hair · Skin care",
      location: "Chennai",
      links: [
        { title: "Book an appointment", url: "https://example.com/book", icon: "CalendarCheck" },
        { title: "Services & prices", url: "https://example.com/services", icon: "Scissors" },
        { title: "Bridal portfolio", url: "https://example.com/bridal", icon: "Image" },
        { title: "Chat on WhatsApp", url: "https://wa.me/910000000000", icon: "WhatsApp" },
      ],
      socials: { instagram: "https://instagram.com", whatsapp: "https://wa.me/910000000000" },
    },
  },
  {
    id: "developer",
    name: "Developer",
    category: "Professional",
    bestFor: "Developers and engineers",
    description:
      "Terminal dark mode with mono type, compact rows on mobile and a numbered index on desktop.",
    themeId: "terminal",
    design: {
      mobileLayout: "compact",
      desktopLayout: "minimal-dir",
      fontFamily: "",
      buttonStyle: "default",
      avatarShape: "rounded",
      backgroundStyle: "solid",
    },
    sample: {
      displayName: "Arjun Dev",
      username: "arjunbuilds",
      bio: "Full-stack developer · React, Node, Go · Open to work",
      location: "Remote",
      links: [
        { title: "GitHub projects", url: "https://github.com", icon: "Github" },
        { title: "Résumé (PDF)", url: "https://example.com/resume", icon: "FileText" },
        { title: "Tech blog", url: "https://example.com/blog", icon: "BookOpen" },
        { title: "Coding tutorials", url: "https://youtube.com", icon: "Youtube" },
        { title: "Hire me", url: "mailto:hello@example.com", icon: "Mail" },
      ],
      socials: { github: "https://github.com", linkedin: "https://linkedin.com", x: "https://x.com" },
    },
  },
  {
    id: "coach-consultant",
    name: "Coach & Consultant",
    category: "Professional",
    bestFor: "Coaches, consultants and freelancers",
    description:
      "Icy glass card with solid navy buttons. Links on the left, a sticky profile on the right on desktop.",
    themeId: "arctic",
    design: {
      mobileLayout: "stack",
      desktopLayout: "right-split",
      fontFamily: "",
      buttonStyle: "default",
      avatarShape: "circle",
      backgroundStyle: "solid",
    },
    sample: {
      displayName: "Priya Raman",
      username: "priyacoach",
      bio: "Career coach · Helped 500+ people land their next role",
      location: "Pune",
      links: [
        { title: "Book a free 15-min call", url: "https://example.com/call", icon: "CalendarCheck" },
        { title: "1:1 coaching plans", url: "https://example.com/plans", icon: "Briefcase" },
        { title: "Free résumé checklist", url: "https://example.com/checklist", icon: "ClipboardCheck" },
        { title: "Client stories", url: "https://example.com/stories", icon: "MessageSquareQuote" },
        { title: "Workshops", url: "https://example.com/workshops", icon: "Presentation" },
      ],
      socials: { linkedin: "https://linkedin.com", instagram: "https://instagram.com", youtube: "https://youtube.com" },
    },
  },
  {
    id: "fitness-coach",
    name: "Fitness Coach",
    category: "Professional",
    bestFor: "Trainers, gyms and yoga teachers",
    description:
      "Jet black with loud lime blocks, a bold accent-bar header and a 3-column grid on desktop.",
    themeId: "lime-punch",
    design: {
      mobileLayout: "bold-brutal",
      desktopLayout: "three-col",
      fontFamily: "",
      buttonStyle: "default",
      avatarShape: "rounded",
      backgroundStyle: "solid",
    },
    sample: {
      displayName: "Coach Vikram",
      username: "fitwithvikram",
      bio: "Strength & fat-loss coach · Online programs 💪",
      location: "Delhi",
      links: [
        { title: "12-week program", url: "https://example.com/program", icon: "Dumbbell" },
        { title: "Free workout plan", url: "https://example.com/free", icon: "ClipboardList" },
        { title: "Diet consultation", url: "https://example.com/diet", icon: "Salad" },
        { title: "Transformations", url: "https://example.com/results", icon: "TrendingUp" },
        { title: "WhatsApp me", url: "https://wa.me/910000000000", icon: "WhatsApp" },
        { title: "Workout videos", url: "https://youtube.com", icon: "Youtube" },
      ],
      socials: { instagram: "https://instagram.com", youtube: "https://youtube.com", whatsapp: "https://wa.me/910000000000" },
    },
  },
  {
    id: "photographer",
    name: "Photographer",
    category: "Music & Art",
    bestFor: "Photographers and filmmakers",
    description:
      "Ivory card with bronze outlines and a serif name. Square tiles on mobile, framed split card on desktop.",
    themeId: "ivory-luxe",
    design: {
      mobileLayout: "cards",
      desktopLayout: "floating-split",
      fontFamily: "",
      buttonStyle: "default",
      avatarShape: "rounded",
      backgroundStyle: "solid",
    },
    sample: {
      displayName: "Karthik Frames",
      username: "karthikframes",
      bio: "Wedding & portrait photographer",
      location: "Kochi",
      links: [
        { title: "Portfolio", url: "https://example.com/portfolio", icon: "Image" },
        { title: "Wedding films", url: "https://youtube.com", icon: "Film" },
        { title: "Packages", url: "https://example.com/packages", icon: "FileText" },
        { title: "Check dates", url: "https://example.com/dates", icon: "CalendarCheck" },
      ],
      socials: { instagram: "https://instagram.com", youtube: "https://youtube.com", whatsapp: "https://wa.me/910000000000" },
    },
  },
  {
    id: "musician",
    name: "Musician",
    category: "Music & Art",
    bestFor: "Singers, bands and DJs",
    description:
      "Retro synthwave glow with floating capsule buttons and a bento grid on desktop.",
    themeId: "vaporwave",
    design: {
      mobileLayout: "pills",
      desktopLayout: "bento",
      fontFamily: "",
      buttonStyle: "default",
      avatarShape: "circle",
      backgroundStyle: "solid",
    },
    sample: {
      displayName: "Nila Beats",
      username: "nilabeats",
      bio: "Indie singer-songwriter · New single out now 🎧",
      location: "Chennai",
      links: [
        { title: "Stream the new single", url: "https://spotify.com", icon: "Music" },
        { title: "Music videos", url: "https://youtube.com", icon: "Youtube" },
        { title: "Upcoming shows", url: "https://example.com/shows", icon: "Ticket" },
        { title: "Merch", url: "https://example.com/merch", icon: "Shirt" },
        { title: "Booking enquiries", url: "mailto:book@example.com", icon: "Mail" },
      ],
      socials: { instagram: "https://instagram.com", youtube: "https://youtube.com", x: "https://x.com" },
    },
  },
  {
    id: "artist",
    name: "Artist",
    category: "Music & Art",
    bestFor: "Illustrators, designers and makers",
    description:
      "Hot pink dots, chunky outlines and hard shadows. App-style tiles that show off commissions and prints.",
    themeId: "bubblegum",
    design: {
      mobileLayout: "cards",
      desktopLayout: "three-col",
      fontFamily: "",
      buttonStyle: "default",
      avatarShape: "rounded",
      backgroundStyle: "solid",
    },
    sample: {
      displayName: "Meera Draws",
      username: "meeradraws",
      bio: "Illustrator · Stickers, prints & commissions ✏️",
      location: "Bengaluru",
      links: [
        { title: "Commissions", url: "https://example.com/commissions", icon: "Palette" },
        { title: "Print shop", url: "https://example.com/prints", icon: "ShoppingBag" },
        { title: "Portfolio", url: "https://example.com/portfolio", icon: "Image" },
        { title: "Procreate brushes", url: "https://example.com/brushes", icon: "Brush" },
      ],
      socials: { instagram: "https://instagram.com", threads: "https://threads.net" },
    },
  },
  {
    id: "student-portfolio",
    name: "Student Portfolio",
    category: "Personal",
    bestFor: "Students and job seekers",
    description:
      "Dot-grid notebook with brutalist shadows, alternating rows on mobile and wide cards on desktop.",
    themeId: "paper-ink",
    design: {
      mobileLayout: "zig-zag",
      desktopLayout: "wide-cards",
      fontFamily: "",
      buttonStyle: "default",
      avatarShape: "rounded",
      backgroundStyle: "solid",
    },
    sample: {
      displayName: "Sneha R",
      username: "sneha.codes",
      bio: "CSE final year · Looking for internships",
      location: "Trichy",
      links: [
        { title: "My résumé", url: "https://example.com/resume", icon: "FileText" },
        { title: "Projects", url: "https://github.com", icon: "Github" },
        { title: "Certificates", url: "https://example.com/certs", icon: "Award" },
        { title: "LinkedIn", url: "https://linkedin.com", icon: "Linkedin" },
      ],
      socials: { linkedin: "https://linkedin.com", github: "https://github.com" },
    },
  },
  {
    id: "wedding-event",
    name: "Wedding & Events",
    category: "Personal",
    bestFor: "Weddings, birthdays and invitations",
    description:
      "Soft blush with elegant serif lettering. One page for the invite, venue map, schedule and photos.",
    themeId: "blush",
    design: {
      mobileLayout: "stack",
      desktopLayout: "centered",
      fontFamily: "",
      buttonStyle: "default",
      avatarShape: "circle",
      backgroundStyle: "waves",
    },
    sample: {
      displayName: "Aditi & Rahul",
      username: "aditiweds",
      bio: "We're getting married! 💍 14 February",
      location: "Udaipur",
      links: [
        { title: "Wedding invitation", url: "https://example.com/invite", icon: "Mail" },
        { title: "Venue location", url: "https://maps.google.com", icon: "MapPin" },
        { title: "Event schedule", url: "https://example.com/schedule", icon: "CalendarHeart" },
        { title: "RSVP", url: "https://example.com/rsvp", icon: "Check" },
        { title: "Photo album", url: "https://example.com/photos", icon: "Images" },
      ],
      socials: { instagram: "https://instagram.com", whatsapp: "https://wa.me/910000000000" },
    },
  },
  {
    id: "clean-minimal",
    name: "Clean Minimal",
    category: "Personal",
    bestFor: "Anyone who wants a calm, simple page",
    description:
      "Quiet off-white page with a borderless numbered list. Nothing extra, just your links.",
    themeId: "minimal",
    design: {
      mobileLayout: "list-minimal",
      desktopLayout: "minimal-dir",
      fontFamily: "",
      buttonStyle: "default",
      avatarShape: "circle",
      backgroundStyle: "solid",
    },
    sample: {
      displayName: "Gowri N",
      username: "gowri",
      bio: "Writer · Reader · Tea person",
      location: "Chennai",
      links: [
        { title: "Read my essays", url: "https://example.com/essays", icon: "BookOpen" },
        { title: "Newsletter", url: "https://example.com/news", icon: "Mail" },
        { title: "Books I recommend", url: "https://example.com/books", icon: "Library" },
        { title: "Say hello", url: "mailto:hello@example.com", icon: "Send" },
      ],
      socials: { instagram: "https://instagram.com", x: "https://x.com" },
    },
  },
  {
    id: "tech-graphite",
    name: "Startup & SaaS",
    category: "Business",
    bestFor: "Startups, apps and indie products",
    description:
      "Matte graphite panel with a lime accent and an app-style top bar on desktop.",
    themeId: "graphite",
    design: {
      mobileLayout: "stack",
      desktopLayout: "top-bar",
      fontFamily: "",
      buttonStyle: "default",
      avatarShape: "rounded",
      backgroundStyle: "solid",
    },
    sample: {
      displayName: "Taskly",
      username: "taskly",
      bio: "The to-do app for busy teams · Free for 5 users",
      location: "Bengaluru",
      links: [
        { title: "Try Taskly free", url: "https://example.com/signup", icon: "Rocket" },
        { title: "Download for Android", url: "https://play.google.com", icon: "Smartphone" },
        { title: "Product demo", url: "https://youtube.com", icon: "CirclePlay" },
        { title: "Changelog", url: "https://example.com/changelog", icon: "ListChecks" },
        { title: "Help centre", url: "https://example.com/help", icon: "LifeBuoy" },
        { title: "Careers", url: "https://example.com/careers", icon: "Briefcase" },
      ],
      socials: { linkedin: "https://linkedin.com", x: "https://x.com", github: "https://github.com" },
    },
  },
];

export function getTemplate(id: string | null | undefined): PageTemplate | undefined {
  return id ? TEMPLATES.find((t) => t.id === id) : undefined;
}

/** True when the page's current design matches the template exactly. */
export function isTemplateActive(data: AppData, tpl: PageTemplate): boolean {
  const p = data.profile;
  const d = tpl.design;
  return (
    data.themeId === tpl.themeId &&
    !p.customBg &&
    !p.customTheme?.enabled &&
    (p.mobileLayout || "stack") === d.mobileLayout &&
    (p.desktopLayout || "split") === d.desktopLayout &&
    (p.buttonStyle || "default") === d.buttonStyle &&
    (p.backgroundStyle || "solid") === d.backgroundStyle
  );
}

let idCounter = 0;
function newLinkId(): string {
  idCounter += 1;
  return `tpl-${Date.now().toString(36)}-${idCounter}`;
}

/** Apply a template's design to the user's data. Identity (name, photo, bio)
 *  and links stay as they are; starter links are added only when asked and
 *  only to a page with no links. */
export function applyTemplate(
  prev: AppData,
  tpl: PageTemplate,
  options: { addStarterLinks?: boolean } = {}
): AppData {
  const d = tpl.design;
  const fillLinks = options.addStarterLinks && prev.links.length === 0;
  return {
    ...prev,
    themeId: tpl.themeId,
    links: fillLinks
      ? tpl.sample.links.map((l) => ({ ...l, id: newLinkId() }))
      : prev.links,
    profile: {
      ...prev.profile,
      customBg: "",
      customColor: "",
      bgOpacity: 0,
      bgBlur: 0,
      fontFamily: d.fontFamily,
      buttonShape: d.buttonShape,
      buttonStyle: d.buttonStyle,
      avatarShape: d.avatarShape,
      mobileLayout: d.mobileLayout,
      desktopLayout: d.desktopLayout,
      backgroundStyle: d.backgroundStyle,
      accentColor: d.accentColor ?? "",
      cardColumns: d.cardColumns,
      customTheme: prev.profile.customTheme
        ? { ...prev.profile.customTheme, enabled: false }
        : undefined,
    },
  };
}

/** A full sample page for previews: the template's demo person on its design. */
export function templatePreviewData(tpl: PageTemplate): AppData {
  const d = tpl.design;
  return {
    themeId: tpl.themeId,
    profile: {
      avatar: "",
      displayName: tpl.sample.displayName,
      username: tpl.sample.username,
      bio: tpl.sample.bio,
      location: tpl.sample.location,
      website: "",
      fontFamily: d.fontFamily,
      buttonShape: d.buttonShape,
      buttonStyle: d.buttonStyle,
      avatarShape: d.avatarShape,
      mobileLayout: d.mobileLayout,
      desktopLayout: d.desktopLayout,
      backgroundStyle: d.backgroundStyle,
      accentColor: d.accentColor,
      cardColumns: d.cardColumns,
    },
    links: tpl.sample.links.map((l, i) => ({ ...l, id: `${tpl.id}-${i}` })),
    socials: tpl.sample.socials,
    settings: { showPrivacyBadge: false, showSocialIcons: true, openLinksInNewTab: true },
    updatedAt: "2026-12-07T00:00:00.000Z",
  };
}

/** Theme name for a template, for labels. */
export function templateThemeName(tpl: PageTemplate): string {
  return getTheme(tpl.themeId).name;
}
