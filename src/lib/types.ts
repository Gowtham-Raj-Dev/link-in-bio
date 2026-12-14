/** Core data model. Everything here is persisted to the browser's
 *  localStorage only — nothing is sent to a server (MVP rule). */

export interface CustomThemeConfig {
  enabled: boolean;
  layout: "center" | "cover" | "card";
  bgType: "solid" | "gradient";
  bgColor: string;
  bgGradientTo: string;
  bgAngle: number;
  pattern: "none" | "dots" | "grid";
  coverColor: string;
  coverGradientTo: string;
  cardBg: string;
  cardOpacity: number;
  textColor: string;
  mutedColor: string;
  buttonBg: string;
  buttonText: string;
  buttonBorder: string;
  buttonShadow: "none" | "soft" | "glow" | "hard";
  iconBg: string;
  accentColor: string;
}

export interface ProfileData {
  avatar: string; // data URL or remote URL
  displayName: string;
  username: string;
  bio: string;
  location: string;
  website: string;
  customBg?: string; // CSS color, gradient, or image URL
  customColor?: string; // CSS text color
  fontFamily?: string; // e.g. "Inter", "Playfair Display"
  backgroundStyle?: "solid" | "bubbles" | "dots" | "waves"; // Custom background pattern/effect
  bgOpacity?: number; // Background dimming (overlay opacity 0-100)
  bgBlur?: number; // Background blur (0-20px)
  bgPosition?: string; // Background image alignment (e.g. '50% 50%')
  uploadedBgImages?: string[]; // Up to 5 user-uploaded background images
  buttonShape?: "pill" | "rounded" | "square"; // Optional override for button corners
  buttonStyle?: "default" | "solid" | "glass" | "outline"; // Optional override for button surface
  avatarShape?: "circle" | "rounded"; // Avatar frame style
  mobileLayout?:
    | "stack"
    | "compact"
    | "cards"
    | "banner"
    | "pills"
    | "split-avatar"
    | "list-minimal"
    | "showcase"
    | "floating-card"
    | "zig-zag"
    | "icon-strip"
    | "bold-brutal"; // Separate mobile layout design (12 options)
  desktopLayout?:
    | "split"
    | "bento"
    | "sidebar"
    | "magazine"
    | "centered"
    | "floating-split"
    | "top-bar"
    | "three-col"
    | "spotlight-desktop"
    | "minimal-dir"
    | "right-split"
    | "wide-cards"; // Separate desktop layout design (12 options)
  cardColumns?: 1 | 2; // Desktop link grid columns
  accentColor?: string; // Optional custom button/accent tint
  customTheme?: CustomThemeConfig; // User-designed custom theme
}

export interface LinkItem {
  id: string;
  title: string;
  url: string;
  icon: string; // lucide icon name
  animation?: "none" | "pulse" | "bounce" | "wobble";
  type?: "link" | "header"; // If header, url/icon are ignored
}

export type SocialPlatform =
  | "instagram"
  | "youtube"
  | "whatsapp"
  | "telegram"
  | "facebook"
  | "linkedin"
  | "github"
  | "threads"
  | "tiktok"
  | "x";

export type SocialLinks = Partial<Record<SocialPlatform, string>>;

export interface UserSettings {
  showPrivacyBadge: boolean;
  showSocialIcons: boolean;
  openLinksInNewTab: boolean;
  showCodeLoveFloater?: boolean;
  themeChosen?: boolean;
  seoTitle?: string;
  seoDescription?: string;
}

/** The full bag of data stored per authenticated user. */
export interface AppData {
  profile: ProfileData;
  links: LinkItem[];
  socials: SocialLinks;
  themeId: string;
  settings: UserSettings;
  updatedAt: string;
}
