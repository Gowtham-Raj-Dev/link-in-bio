"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Image as ImageIcon, LayoutTemplate, Lock, Palette as PaletteIcon, RotateCcw, Shuffle, SlidersHorizontal, Trash2, Undo2, Upload, Wand2 } from "lucide-react";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { PreviewFrame } from "@/components/profile/preview-frame";
import { useAppData } from "@/hooks/use-app-data";
import { PROFILE_FONT_OPTIONS, PROFILE_FONTS_URL, THEMES, getTheme, pickRandomThemeId, type Theme } from "@/lib/themes";
import { cn } from "@/lib/utils";
import { MiniProfile, SAMPLE_PROFILES } from "@/components/marketing/mini-profile";
import type { AppData, CustomThemeConfig, ProfileData } from "@/lib/types";
import { TemplateGallery } from "@/components/templates/template-gallery";
import { TEMPLATES, applyTemplate, getTemplate, isTemplateActive, type PageTemplate } from "@/lib/templates";

const SAMPLE = SAMPLE_PROFILES.creator;

const IMAGE_BACKGROUNDS = [
  { id: "img-1", name: "Abstract Fluid", url: "/bg-images/bg-1.webp" },
  { id: "img-2", name: "Deep Space", url: "/bg-images/bg-2.jpg" },
  { id: "img-3", name: "Misty Forest", url: "/bg-images/bg-3.avif" },
  { id: "img-4", name: "Mesh Gradient", url: "/bg-images/bg-4.jpg" },
  { id: "img-5", name: "Cyberpunk City", url: "/bg-images/bg-5.jpg" },
  { id: "img-6", name: "Clean Minimal", url: "/bg-images/bg-6.jpg" },
  { id: "img-7", name: "Aurora", url: "/bg-images/bg-7.jpg" },
  { id: "img-8", name: "Neon Lines", url: "/bg-images/bg-8.jpg" },
  { id: "img-9", name: "Dark Texture", url: "/bg-images/bg-9.webp" },
  { id: "img-10", name: "Liquid Color", url: "/bg-images/bg-10.jpg" },
];

const THEME_FILTERS = ["All", "Dark", "Light", "New"] as const;

const MOBILE_LAYOUT_OPTIONS: { id: NonNullable<ProfileData["mobileLayout"]>; label: string; desc: string }[] = [
  { id: "stack", label: "Classic Stack", desc: "Centered avatar & stacked buttons" },
  { id: "compact", label: "Compact List", desc: "Inline header & tight slim rows" },
  { id: "cards", label: "2-Column Tiles", desc: "Square app-style grid on mobile" },
  { id: "banner", label: "Hero Sheet", desc: "Rounded sheet over gradient banner" },
  { id: "pills", label: "Floating Pills", desc: "Centered capsules with round badges" },
  { id: "split-avatar", label: "Left Identity", desc: "Framed ID card bar & links below" },
  { id: "list-minimal", label: "Minimal Divider", desc: "Indexed borderless editorial list" },
  { id: "showcase", label: "Spotlight Hero", desc: "Highlighted lead card + 2-col grid" },
  { id: "floating-card", label: "Glass Shell", desc: "Whole page inside elevated glass frame" },
  { id: "zig-zag", label: "Alternating Flow", desc: "Mirrored left/right playful link rows" },
  { id: "icon-strip", label: "Quick Tiles + Stack", desc: "Top 3 quick-launch tiles + stack" },
  { id: "bold-brutal", label: "Neo Framed", desc: "Accent bar header & hard offset frames" },
];

const DESKTOP_LAYOUT_OPTIONS: { id: NonNullable<ProfileData["desktopLayout"]>; label: string; desc: string }[] = [
  { id: "split", label: "Split Showcase", desc: "Sticky profile left, full links right" },
  { id: "bento", label: "Bento Grid", desc: "Top hero banner card & 3-col tiles" },
  { id: "sidebar", label: "Full Sidebar", desc: "Edge-to-edge docked glass sidebar" },
  { id: "magazine", label: "Editorial Hero", desc: "Masthead hero + wide 2-col links" },
  { id: "centered", label: "Classic Centered", desc: "Single narrow stack on desktop" },
  { id: "floating-split", label: "Framed Split Card", desc: "Floating glass split-pane container" },
  { id: "top-bar", label: "App Top Bar", desc: "Compact horizontal bar + 3-col grid" },
  { id: "three-col", label: "Studio 3-Col Grid", desc: "Centered hero + crisp 3-col link cards" },
  { id: "spotlight-desktop", label: "Hero + 3-Col Desk", desc: "Full-width featured banner + 3-col" },
  { id: "minimal-dir", label: "Editorial Index", desc: "Left bio + numbered hairline directory" },
  { id: "right-split", label: "Right Profile Split", desc: "Wide links left, sticky profile right" },
  { id: "wide-cards", label: "Widescreen Feed", desc: "Panoramic wide cards with bold type" },
];

function MobileLayoutDiagram({ id }: { id: NonNullable<ProfileData["mobileLayout"]> }) {
  return (
    <div
      className={cn(
        "relative flex h-[64px] w-[44px] shrink-0 flex-col overflow-hidden rounded-lg border border-border/80 bg-background/80 p-1.5",
        id === "floating-card" && "bg-primary/10 ring-1 ring-primary/40",
        id === "bold-brutal" && "border-primary/70"
      )}
    >
      {id === "banner" && (
        <div className="brand-gradient -mx-1.5 -mt-1.5 mb-1 h-4 w-[calc(100%+12px)] shrink-0" />
      )}
      {id === "split-avatar" ? (
        <div className="mb-1.5 flex items-center gap-1 rounded border border-primary/30 bg-primary/10 p-1">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-primary/70" />
          <div className="flex flex-1 flex-col gap-0.5">
            <span className="h-1 w-full rounded bg-foreground/50" />
            <span className="h-0.5 w-2/3 rounded bg-muted-foreground/40" />
          </div>
        </div>
      ) : id === "compact" ? (
        <div className="mb-1.5 flex items-center gap-1">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-primary/70" />
          <span className="h-1 flex-1 rounded bg-foreground/50" />
        </div>
      ) : id === "bold-brutal" ? (
        <div className="mb-1.5 flex flex-col gap-0.5 border-l-2 border-primary pl-1">
          <span className="h-2 w-2 rounded-full bg-primary/80" />
          <span className="h-1 w-5 rounded bg-foreground/60" />
        </div>
      ) : (
        <div className={`mb-1.5 flex flex-col items-center gap-0.5 ${id === "banner" ? "-mt-2.5" : ""}`}>
          <span className="h-3 w-3 rounded-full border border-background bg-primary/75" />
          <span className="h-1 w-5 rounded bg-foreground/45" />
        </div>
      )}

      {id === "cards" ? (
        <div className="grid flex-1 grid-cols-2 gap-1">
          <span className="rounded bg-muted-foreground/25" />
          <span className="rounded bg-muted-foreground/25" />
          <span className="rounded bg-muted-foreground/25" />
          <span className="rounded bg-muted-foreground/25" />
        </div>
      ) : id === "showcase" ? (
        <div className="grid flex-1 grid-cols-2 gap-1">
          <span className="col-span-2 h-3.5 rounded bg-primary/65" />
          <span className="rounded bg-muted-foreground/25" />
          <span className="rounded bg-muted-foreground/25" />
        </div>
      ) : id === "icon-strip" ? (
        <div className="flex flex-1 flex-col gap-1">
          <div className="grid grid-cols-3 gap-0.5">
            <span className="h-3 rounded-sm bg-primary/45" />
            <span className="h-3 rounded-sm bg-primary/45" />
            <span className="h-3 rounded-sm bg-primary/45" />
          </div>
          <span className="h-1.5 rounded bg-muted-foreground/25" />
          <span className="h-1.5 rounded bg-muted-foreground/25" />
        </div>
      ) : id === "zig-zag" ? (
        <div className="flex flex-1 flex-col gap-1">
          <span className="h-2 w-4/5 self-start rounded bg-primary/45" />
          <span className="h-2 w-4/5 self-end rounded bg-muted-foreground/35" />
          <span className="h-2 w-4/5 self-start rounded bg-primary/45" />
        </div>
      ) : id === "list-minimal" ? (
        <div className="flex flex-1 flex-col justify-between divide-y divide-border/80 rounded border border-border/60 px-1 py-0.5">
          <span className="h-1.5 w-full" />
          <span className="h-1.5 w-full" />
          <span className="h-1.5 w-full" />
        </div>
      ) : id === "pills" ? (
        <div className="flex flex-1 flex-col gap-1">
          <span className="h-2 rounded-full bg-primary/40" />
          <span className="h-2 rounded-full bg-muted-foreground/25" />
          <span className="h-2 rounded-full bg-muted-foreground/25" />
        </div>
      ) : id === "bold-brutal" ? (
        <div className="flex flex-1 flex-col gap-1">
          <span className="h-2 rounded-sm border border-primary/70 bg-background shadow-[2px_2px_0_0_currentColor] text-primary/70" />
          <span className="h-2 rounded-sm border border-primary/70 bg-background shadow-[2px_2px_0_0_currentColor] text-primary/70" />
        </div>
      ) : id === "compact" ? (
        <div className="flex flex-1 flex-col gap-0.5">
          <span className="h-1.5 rounded-sm bg-muted-foreground/30" />
          <span className="h-1.5 rounded-sm bg-muted-foreground/30" />
          <span className="h-1.5 rounded-sm bg-muted-foreground/30" />
          <span className="h-1.5 rounded-sm bg-muted-foreground/30" />
        </div>
      ) : (
        <div className="flex flex-1 flex-col gap-1">
          <span className="h-2 rounded bg-primary/30" />
          <span className="h-2 rounded bg-muted-foreground/25" />
          <span className="h-2 rounded bg-muted-foreground/25" />
        </div>
      )}
    </div>
  );
}

function DesktopLayoutDiagram({ id }: { id: NonNullable<ProfileData["desktopLayout"]> }) {
  return (
    <div
      className={cn(
        "mb-2.5 flex h-12 w-full overflow-hidden rounded-lg border border-border/80 bg-background/80 p-1.5",
        id === "floating-split" && "bg-primary/10 ring-1 ring-primary/35"
      )}
    >
      {id === "sidebar" ? (
        <div className="flex h-full w-full gap-1.5">
          <div className="flex w-1/3 flex-col items-start justify-center gap-1 rounded bg-primary/20 p-1">
            <span className="h-2.5 w-2.5 rounded-full bg-primary/80" />
            <span className="h-1 w-4/5 rounded bg-foreground/50" />
          </div>
          <div className="grid flex-1 grid-cols-2 gap-1 p-0.5">
            <span className="rounded bg-muted-foreground/25" />
            <span className="rounded bg-muted-foreground/25" />
            <span className="rounded bg-muted-foreground/25" />
            <span className="rounded bg-muted-foreground/25" />
          </div>
        </div>
      ) : id === "split" || id === "floating-split" ? (
        <div className="flex h-full w-full items-center gap-2 px-1">
          <div className="flex w-2/5 flex-col items-start gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-primary/75" />
            <span className="h-1 w-full rounded bg-foreground/50" />
            <span className="h-0.5 w-2/3 rounded bg-muted-foreground/40" />
          </div>
          <div className="flex flex-1 flex-col gap-1">
            <span className="h-2 rounded bg-muted-foreground/30" />
            <span className="h-2 rounded bg-muted-foreground/25" />
            <span className="h-2 rounded bg-muted-foreground/25" />
          </div>
        </div>
      ) : id === "right-split" ? (
        <div className="flex h-full w-full items-center gap-2 px-1">
          <div className="flex flex-1 flex-col gap-1">
            <span className="h-2 rounded bg-muted-foreground/30" />
            <span className="h-2 rounded bg-muted-foreground/25" />
            <span className="h-2 rounded bg-muted-foreground/25" />
          </div>
          <div className="flex w-2/5 flex-col items-start gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-primary/75" />
            <span className="h-1 w-full rounded bg-foreground/50" />
            <span className="h-0.5 w-2/3 rounded bg-muted-foreground/40" />
          </div>
        </div>
      ) : id === "minimal-dir" ? (
        <div className="flex h-full w-full items-center gap-2 px-1">
          <div className="flex w-1/3 flex-col items-start gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-primary/75" />
            <span className="h-1 w-full rounded bg-foreground/50" />
          </div>
          <div className="flex flex-1 flex-col justify-between divide-y divide-border/80 rounded border border-border/70 px-1.5 py-0.5">
            <span className="h-1.5 w-full" />
            <span className="h-1.5 w-full" />
            <span className="h-1.5 w-full" />
          </div>
        </div>
      ) : id === "bento" ? (
        <div className="flex h-full w-full flex-col gap-1">
          <div className="flex items-center gap-1.5 rounded bg-primary/20 px-1.5 py-1">
            <span className="h-2 w-2 rounded-full bg-primary/80" />
            <span className="h-1 w-8 rounded bg-foreground/50" />
          </div>
          <div className="grid flex-1 grid-cols-3 gap-1">
            <span className="col-span-2 rounded bg-muted-foreground/30" />
            <span className="rounded bg-muted-foreground/25" />
          </div>
        </div>
      ) : id === "top-bar" ? (
        <div className="flex h-full w-full flex-col gap-1">
          <div className="flex items-center justify-between rounded bg-muted-foreground/20 px-1.5 py-0.5">
            <span className="h-1.5 w-1.5 rounded-full bg-primary/80" />
            <span className="h-1 w-4 rounded bg-primary/50" />
          </div>
          <div className="grid flex-1 grid-cols-3 gap-1">
            <span className="rounded bg-muted-foreground/25" />
            <span className="rounded bg-muted-foreground/25" />
            <span className="rounded bg-muted-foreground/25" />
          </div>
        </div>
      ) : id === "three-col" ? (
        <div className="flex h-full w-full flex-col items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-primary/75" />
          <div className="grid w-full flex-1 grid-cols-3 gap-1">
            <span className="rounded bg-muted-foreground/25" />
            <span className="rounded bg-muted-foreground/25" />
            <span className="rounded bg-muted-foreground/25" />
          </div>
        </div>
      ) : id === "spotlight-desktop" ? (
        <div className="flex h-full w-full flex-col gap-1">
          <span className="h-2.5 w-full rounded bg-primary/65" />
          <div className="grid flex-1 grid-cols-3 gap-1">
            <span className="rounded bg-muted-foreground/25" />
            <span className="rounded bg-muted-foreground/25" />
            <span className="rounded bg-muted-foreground/25" />
          </div>
        </div>
      ) : id === "magazine" ? (
        <div className="flex h-full w-full flex-col items-center gap-1">
          <span className="h-1.5 w-10 rounded bg-primary/70" />
          <div className="h-px w-full bg-border" />
          <div className="grid w-full flex-1 grid-cols-2 gap-1">
            <span className="rounded bg-muted-foreground/25" />
            <span className="rounded bg-muted-foreground/25" />
          </div>
        </div>
      ) : id === "wide-cards" ? (
        <div className="mx-auto flex h-full w-4/5 flex-col items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-primary/75" />
          <span className="h-2 w-full rounded bg-muted-foreground/30" />
          <span className="h-2 w-full rounded bg-muted-foreground/25" />
        </div>
      ) : (
        <div className="mx-auto flex h-full w-1/2 flex-col items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-primary/75" />
          <span className="h-1.5 w-full rounded bg-muted-foreground/30" />
          <span className="h-1.5 w-full rounded bg-muted-foreground/25" />
        </div>
      )}
    </div>
  );
}

const DESKTOP_COL_OPTIONS: { value: undefined | 1 | 2; label: string }[] = [
  { value: undefined, label: "Auto" },
  { value: 1, label: "1 Column" },
  { value: 2, label: "2 Columns" },
];

const BUTTON_SHAPE_OPTIONS: { value: undefined | ProfileData["buttonShape"]; label: string }[] = [
  { value: undefined, label: "Default" },
  { value: "pill", label: "Pill" },
  { value: "rounded", label: "Rounded" },
  { value: "square", label: "Square" },
];

const BUTTON_STYLE_OPTIONS: { value: NonNullable<ProfileData["buttonStyle"]>; label: string }[] = [
  { value: "default", label: "Theme Default" },
  { value: "solid", label: "Solid Accent" },
  { value: "glass", label: "Frosted Glass" },
  { value: "outline", label: "Outline" },
];

const AVATAR_SHAPE_OPTIONS: { value: NonNullable<ProfileData["avatarShape"]>; label: string }[] = [
  { value: "circle", label: "Circle" },
  { value: "rounded", label: "Rounded Square" },
];

const BG_EFFECT_OPTIONS: { value: NonNullable<ProfileData["backgroundStyle"]>; label: string }[] = [
  { value: "solid", label: "None" },
  { value: "bubbles", label: "Glow Orbs" },
  { value: "dots", label: "Dot Grid" },
  { value: "waves", label: "Waves" },
];

const CUSTOM_STARTERS: { name: string; config: Omit<CustomThemeConfig, "enabled"> }[] = [
  {
    name: "Indigo Night",
    config: {
      layout: "card",
      bgType: "gradient",
      bgColor: "#0f172a",
      bgGradientTo: "#312e81",
      bgAngle: 145,
      pattern: "none",
      coverColor: "#4f46e5",
      coverGradientTo: "#9333ea",
      cardBg: "#0b1120",
      cardOpacity: 72,
      textColor: "#f8fafc",
      mutedColor: "#a5b4fc",
      buttonBg: "#1e293b",
      buttonText: "#f8fafc",
      buttonBorder: "#4f46e5",
      buttonShadow: "glow",
      iconBg: "#312e81",
      accentColor: "#818cf8",
    },
  },
  {
    name: "Coral Sunset",
    config: {
      layout: "cover",
      bgType: "gradient",
      bgColor: "#fff7ed",
      bgGradientTo: "#ffe4e6",
      bgAngle: 180,
      pattern: "none",
      coverColor: "#fb923c",
      coverGradientTo: "#e11d48",
      cardBg: "#ffffff",
      cardOpacity: 85,
      textColor: "#431407",
      mutedColor: "#9a3412",
      buttonBg: "#ffffff",
      buttonText: "#431407",
      buttonBorder: "#fed7aa",
      buttonShadow: "soft",
      iconBg: "#ffedd5",
      accentColor: "#f97316",
    },
  },
  {
    name: "Mint Paper",
    config: {
      layout: "center",
      bgType: "solid",
      bgColor: "#ecfdf5",
      bgGradientTo: "#d1fae5",
      bgAngle: 160,
      pattern: "dots",
      coverColor: "#10b981",
      coverGradientTo: "#047857",
      cardBg: "#ffffff",
      cardOpacity: 90,
      textColor: "#064e3b",
      mutedColor: "#047857",
      buttonBg: "#ffffff",
      buttonText: "#064e3b",
      buttonBorder: "#064e3b",
      buttonShadow: "hard",
      iconBg: "#a7f3d0",
      accentColor: "#059669",
    },
  },
  {
    name: "Cyber Cyan",
    config: {
      layout: "center",
      bgType: "solid",
      bgColor: "#09090b",
      bgGradientTo: "#18181b",
      bgAngle: 135,
      pattern: "grid",
      coverColor: "#06b6d4",
      coverGradientTo: "#3b82f6",
      cardBg: "#18181b",
      cardOpacity: 80,
      textColor: "#ecfeff",
      mutedColor: "#22d3ee",
      buttonBg: "#111827",
      buttonText: "#ecfeff",
      buttonBorder: "#06b6d4",
      buttonShadow: "glow",
      iconBg: "#164e63",
      accentColor: "#22d3ee",
    },
  },
];

function firstHex(value: string | undefined, fallback: string): string {
  const match = value?.match(/#[0-9a-f]{3,6}/i);
  if (!match) return fallback;
  const h = match[0];
  if (h.length === 4) {
    return `#${h[1]}${h[1]}${h[2]}${h[2]}${h[3]}${h[3]}`;
  }
  return h.slice(0, 7);
}

function themeToCustomConfig(theme: Theme): CustomThemeConfig {
  const isLight = theme.tag === "Light";
  return {
    enabled: true,
    layout: theme.layout,
    bgType: theme.background.includes("gradient(") ? "gradient" : "solid",
    bgColor: firstHex(theme.background, isLight ? "#f8fafc" : "#0b1026"),
    bgGradientTo: firstHex(theme.background.split(",")[1], isLight ? "#e2e8f0" : "#1e1b4b"),
    bgAngle: 145,
    pattern: theme.pattern?.includes("linear-gradient") ? "grid" : theme.pattern ? "dots" : "none",
    coverColor: firstHex(theme.cover, theme.accent),
    coverGradientTo: firstHex(theme.cover?.split(",")[1], theme.text),
    cardBg: firstHex(theme.card, isLight ? "#ffffff" : "#0f172a"),
    cardOpacity: 70,
    textColor: firstHex(theme.text, isLight ? "#111827" : "#f8fafc"),
    mutedColor: firstHex(theme.muted, theme.accent),
    buttonBg: theme.buttonBg === "transparent" ? (isLight ? "#ffffff" : "#111827") : firstHex(theme.buttonBg, isLight ? "#ffffff" : "#1e293b"),
    buttonText: firstHex(theme.buttonText, isLight ? "#111827" : "#f8fafc"),
    buttonBorder: firstHex(theme.buttonBorder, theme.accent),
    buttonShadow: theme.buttonShadow?.includes("4px 4px 0")
      ? "hard"
      : theme.buttonShadow?.includes("0 0 ")
        ? "glow"
        : theme.buttonShadow
          ? "soft"
          : "none",
    iconBg: firstHex(theme.iconBg, theme.accent),
    accentColor: firstHex(theme.accent, "#6366f1"),
  };
}

function ColorField({
  label,
  value,
  onChange,
  onCommit,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  onCommit: (val: string) => void;
}) {
  const swatch = firstHex(value, "#6366f1");
  return (
    <div>
      <Label className="mb-1.5 block text-xs">{label}</Label>
      <div className="flex gap-2">
        <div className="relative shrink-0">
          <input
            type="color"
            value={swatch}
            onChange={(e) => onChange(e.target.value)}
            onBlur={(e) => onCommit(e.target.value)}
            className="absolute inset-0 h-9 w-11 cursor-pointer opacity-0"
            title={label}
          />
          <div
            className="flex h-9 w-11 items-center justify-center rounded-md border border-input shadow-sm"
            style={{ background: value || swatch }}
          />
        </div>
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={(e) => onCommit(e.target.value)}
          className="h-9 text-xs font-mono"
        />
      </div>
    </div>
  );
}

export default function ThemesPage() {
  const { data, ready, update } = useAppData();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<"templates" | "colors" | "create" | "images" | "my_images" | "advanced">("templates");
  const [addStarterLinks, setAddStarterLinks] = useState(true);
  const [undoState, setUndoState] = useState<{ name: string; before: AppData } | null>(null);
  const templateParamHandled = useRef(false);
  const [themeFilter, setThemeFilter] = useState<(typeof THEME_FILTERS)[number]>("All");
  const toastTimer = useRef<number | null>(null);

  const applyTemplateToPage = (tpl: PageTemplate, opts: { addStarterLinks: boolean }) => {
    if (!data) return;
    const before = data;
    const fillLinks = opts.addStarterLinks && data.links.length === 0;
    update((prev) => ({
      ...applyTemplate(prev, tpl, { addStarterLinks: opts.addStarterLinks }),
      settings: { ...prev.settings, themeChosen: true },
    }));
    setUndoState({ name: tpl.name, before });
    showToast(
      fillLinks
        ? `${tpl.name} template applied with ${tpl.sample.links.length} starter links. Edit them in Links.`
        : `${tpl.name} template applied`
    );
  };

  // The public /templates page links here as /dashboard/themes?template=<id>.
  useEffect(() => {
    if (!ready || !data || templateParamHandled.current) return;
    templateParamHandled.current = true;
    const params = new URLSearchParams(window.location.search);
    const tpl = getTemplate(params.get("template"));
    if (!tpl) return;
    applyTemplateToPage(tpl, { addStarterLinks: true });
    params.delete("template");
    const qs = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, data]);

  if (!ready || !data) return <div className="h-96 rounded-2xl skeleton" />;

  const activeTemplateId = TEMPLATES.find((t) => isTemplateActive(data, t))?.id;

  const currentTheme = getTheme(data.themeId);
  const customDraft: CustomThemeConfig = data.profile.customTheme ?? {
    ...themeToCustomConfig(currentTheme),
    enabled: false,
  };
  const filteredThemes =
    themeFilter === "All" ? THEMES : THEMES.filter((t) => t.tag === themeFilter);

  const notifyDebounced = (msg: string) => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => showToast(msg), 420);
  };

  const patchProfile = (patch: Partial<ProfileData>, toastMsg?: string) => {
    update((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
    if (toastMsg) showToast(toastMsg);
  };

  const updateCustomTheme = (patch: Partial<CustomThemeConfig>, toastMsg?: string) => {
    update((prev) => {
      const base = prev.profile.customTheme ?? themeToCustomConfig(getTheme(prev.themeId));
      return {
        ...prev,
        settings: { ...prev.settings, themeChosen: true },
        profile: {
          ...prev.profile,
          customBg: "",
          customColor: "",
          customTheme: { ...base, ...patch, enabled: true },
        },
      };
    });
    if (toastMsg) notifyDebounced(toastMsg);
  };

  const resetAdvanced = () => {
    patchProfile(
      {
        fontFamily: "",
        buttonShape: undefined,
        buttonStyle: "default",
        avatarShape: "circle",
        mobileLayout: "stack",
        desktopLayout: "split",
        cardColumns: undefined,
        backgroundStyle: "solid",
        accentColor: "",
      },
      "Advanced options reset to theme defaults"
    );
  };

  const selectTheme = (id: string) => {
    const picked = getTheme(id);
    update((prev) => ({
      ...prev,
      themeId: id,
      settings: { ...prev.settings, themeChosen: true },
      profile: {
        ...prev.profile,
        customBg: "",
        customColor: "",
        bgOpacity: 0,
        bgBlur: 0,
        customTheme: prev.profile.customTheme
          ? { ...prev.profile.customTheme, enabled: false }
          : undefined,
      },
    }));
    showToast(`Theme switched to ${picked.name}`);
  };

  const selectImage = (url: string, label?: string) => {
    update((p) => ({
      ...p,
      profile: {
        ...p.profile,
        customBg: `url('${url}')`,
        backgroundStyle: "solid",
        customColor: "#ffffff",
        customTheme: p.profile.customTheme
          ? { ...p.profile.customTheme, enabled: false }
          : undefined,
      },
    }));
    showToast(label ? `Background image set to ${label}` : "Custom background image applied");
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX_WIDTH = 1080;
        let width = img.width;
        let height = img.height;

        if (width > MAX_WIDTH) {
          height = Math.round((height * MAX_WIDTH) / width);
          width = MAX_WIDTH;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL("image/jpeg", 0.7);
        update(p => {
          const prevImgs = p.profile.uploadedBgImages || [];
          // Put the new image at the start, keep up to 5 total
          const newImgs = [dataUrl, ...prevImgs].slice(0, 5);
          return {
            ...p,
            profile: {
              ...p.profile,
              uploadedBgImages: newImgs,
              customBg: `url('${dataUrl}')`,
              backgroundStyle: "solid",
              customColor: "#ffffff",
              customTheme: p.profile.customTheme
                ? { ...p.profile.customTheme, enabled: false }
                : undefined,
            }
          };
        });
        showToast("Background image uploaded & applied");
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const deleteUploadedImage = (e: React.MouseEvent, index: number) => {
    e.stopPropagation();
    update(p => {
      const imgs = [...(p.profile.uploadedBgImages || [])];
      const removed = imgs.splice(index, 1)[0];
      const newProfile = { ...p.profile, uploadedBgImages: imgs };
      
      // If deleted image was active, switch to another upload or none
      if (newProfile.customBg?.includes(removed)) {
        newProfile.customBg = imgs.length > 0 ? `url('${imgs[0]}')` : "";
      }
      return { ...p, profile: newProfile };
    });
    showToast("Uploaded image removed");
  };

  const themeLocked = !data.settings.themeChosen && !data.profile.customTheme?.enabled && !data.profile.customBg;
  const isFirstThemeSetup = themeLocked;
  const starterChoices = THEMES.slice(0, 6);
  const LOCKED_TABS = new Set(["create", "images", "my_images", "advanced"]);
  const activeTabIsLocked = themeLocked && LOCKED_TABS.has(activeTab);

  const confirmStarterAndEdit = () => {
    update((prev) => ({
      ...prev,
      settings: { ...prev.settings, themeChosen: true },
    }));
    setActiveTab("create");
    showToast(`Theme "${currentTheme.name}" confirmed — Creator Studio unlocked!`);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <link rel="stylesheet" href={PROFILE_FONTS_URL} />

      {/* Full-width Studio Header & Navigation Bar (never crushed beside preview) */}
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight">Appearance Studio</h1>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-foreground">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ background: customDraft.enabled ? customDraft.accentColor : currentTheme.accent }}
                />
                {customDraft.enabled ? "Custom Studio Theme" : currentTheme.name}
              </span>
            </div>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Start with a random look or pick from {TEMPLATES.length} templates and {THEMES.length} themes, then customize in Creator Studio.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => selectTheme(pickRandomThemeId(data.themeId))}
              className="gap-1.5"
            >
              <Shuffle className="h-3.5 w-3.5" /> Random Theme
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => {
                if (themeLocked) {
                  setActiveTab("colors");
                  showToast("Choose a theme or click Use & Edit first to unlock Creator Studio.");
                  return;
                }
                setActiveTab("create");
              }}
              className="gap-1.5"
            >
              {themeLocked ? <Lock className="h-3.5 w-3.5" /> : <Wand2 className="h-3.5 w-3.5" />}
              {themeLocked ? "Pick a Theme to Edit" : "Open Creator Studio"}
            </Button>
          </div>
        </div>

        {/* Clean scrollable Studio Tabs */}
        <div className="flex gap-1.5 overflow-x-auto rounded-xl border border-border bg-muted/60 p-1.5">
          {[
            { id: "templates", label: "Templates", icon: LayoutTemplate, locked: false },
            { id: "colors", label: "Themes", icon: PaletteIcon, locked: false },
            { id: "create", label: "Creator Studio", icon: Wand2, locked: themeLocked },
            { id: "images", label: "Backgrounds", icon: ImageIcon, locked: themeLocked },
            { id: "my_images", label: "My Uploads", icon: Upload, locked: themeLocked },
            { id: "advanced", label: "Layout & Effects", icon: SlidersHorizontal, locked: themeLocked },
          ].map((t) => {
            const TabIcon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  if (t.locked) {
                    setActiveTab("colors");
                    showToast("Choose a starting theme or template first to unlock editing.");
                    return;
                  }
                  setActiveTab(t.id as typeof activeTab);
                }}
                className={cn(
                  "flex shrink-0 cursor-pointer items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all sm:text-sm",
                  active
                    ? "bg-background text-foreground shadow-sm ring-1 ring-border"
                    : t.locked
                      ? "text-muted-foreground/55 hover:text-muted-foreground"
                      : "text-muted-foreground hover:bg-background/50 hover:text-foreground"
                )}
              >
                <TabIcon className="h-4 w-4 shrink-0" />
                <span>{t.label}</span>
                {t.locked && <Lock className="h-3 w-3 opacity-75" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 1 Initial Starter Theme Selector for newly signed-in creators */}
      {isFirstThemeSetup && (
        <div className="rounded-2xl border border-primary/30 bg-primary/[0.04] p-5 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-primary">
                Step 1 · Choose Your Starting Look
              </p>
              <h2 className="mt-0.5 text-base font-bold text-foreground">
                We picked &ldquo;{currentTheme.name}&rdquo; at random — keep it, shuffle, or pick a theme below before editing
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => selectTheme(pickRandomThemeId(data.themeId))}
                className="gap-1.5"
              >
                <Shuffle className="h-3.5 w-3.5" /> Shuffle Again
              </Button>
              <Button type="button" size="sm" onClick={confirmStarterAndEdit}>
                Use &amp; Edit in Studio →
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {starterChoices.map((th) => {
              const selected = data.themeId === th.id;
              return (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => selectTheme(th.id)}
                  className={cn(
                    "flex cursor-pointer flex-col overflow-hidden rounded-xl border text-left transition-all",
                    selected ? "border-primary ring-2 ring-primary/30" : "border-border bg-card hover:border-primary/40"
                  )}
                >
                  <div className="h-12 w-full" style={{ background: th.cover || th.background }} />
                  <div className="p-2">
                    <p className="truncate text-xs font-semibold text-foreground">{th.name}</p>
                    <p className="text-[10px] text-muted-foreground">{th.tag}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Two-Column Studio Body + Sticky Live Preview */}
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="min-w-0 space-y-6">

        {activeTab === "colors" && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {THEME_FILTERS.map((tag) => {
                const count = tag === "All" ? THEMES.length : THEMES.filter((t) => t.tag === tag).length;
                const selected = themeFilter === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setThemeFilter(tag)}
                    className={cn(
                      "cursor-pointer rounded-full border px-3.5 py-1 text-xs font-medium transition-colors",
                      selected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                    )}
                  >
                    {tag} ({count})
                  </button>
                );
              })}
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => selectTheme(pickRandomThemeId(data.themeId))}
              className="gap-1.5"
            >
              <Shuffle className="h-3.5 w-3.5" /> Shuffle theme
            </Button>
          </div>
        )}

        {activeTabIsLocked ? (
          <div className="rounded-2xl border border-dashed border-primary/40 bg-card p-8 text-center space-y-4">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Lock className="h-6 w-6" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-foreground">Choose a Theme First to Unlock Editing</h2>
              <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-muted-foreground">
                Pick a template, click any color theme, shuffle a random starter theme, or confirm &ldquo;{currentTheme.name}&rdquo; below to unlock Creator Studio, Backgrounds, and Layout customization.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setActiveTab("colors")}>
                Browse {THEMES.length} Themes
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={() => setActiveTab("templates")}>
                Browse Templates
              </Button>
              <Button type="button" size="sm" onClick={confirmStarterAndEdit}>
                Use &ldquo;{currentTheme.name}&rdquo; &amp; Unlock →
              </Button>
            </div>
          </div>
        ) : activeTab === "templates" ? (
          <div className="space-y-4">
            <div className="rounded-2xl border border-border bg-card p-4 text-sm">
              <p className="font-semibold tracking-tight">Ready-made templates</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                A template sets the theme, mobile layout, desktop layout, buttons and background together.
                Your name, photo, bio and links stay as they are. You can still change anything afterwards
                in the other tabs.
              </p>
              {data.links.length === 0 && (
                <label className="mt-3 flex cursor-pointer items-center gap-2 text-xs font-medium">
                  <input
                    type="checkbox"
                    className="h-4 w-4 cursor-pointer accent-primary"
                    checked={addStarterLinks}
                    onChange={(e) => setAddStarterLinks(e.target.checked)}
                  />
                  Your page has no links yet. Add the template&apos;s starter links too (you can edit them later).
                </label>
              )}
              {undoState && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted px-3 py-2 text-xs">
                  <span>
                    <strong>{undoState.name}</strong> applied.
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const before = undoState.before;
                      update(() => before);
                      setUndoState(null);
                      showToast("Template undone. Your previous design is back.");
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1 font-medium hover:border-primary/50"
                  >
                    <Undo2 className="h-3.5 w-3.5" /> Undo
                  </button>
                </div>
              )}
            </div>
            <TemplateGallery
              activeId={activeTemplateId}
              columns="sm:grid-cols-2 xl:grid-cols-3"
              desktopColumns="xl:grid-cols-2"
              renderAction={(tpl) => (
                <Button
                  type="button"
                  size="sm"
                  className="w-full"
                  variant={activeTemplateId === tpl.id ? "outline" : undefined}
                  onClick={() => applyTemplateToPage(tpl, { addStarterLinks })}
                >
                  {activeTemplateId === tpl.id ? "In use · Apply again" : "Use this template"}
                </Button>
              )}
            />
          </div>
        ) : activeTab === "create" ? (
          <div className="space-y-5">
            <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-semibold tracking-tight">Design Your Own Theme</h2>
                    {customDraft.enabled && (
                      <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500">
                        Active
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Customize every color, gradient, layout, card and button style live.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      updateCustomTheme(themeToCustomConfig(currentTheme), `Loaded ${currentTheme.name} colors as starter`)
                    }
                  >
                    Copy from {currentTheme.name}
                  </Button>
                  {customDraft.enabled && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => selectTheme(data.themeId)}
                    >
                      Disable Custom
                    </Button>
                  )}
                </div>
              </div>

              <div>
                <Label className="mb-2 block text-xs">Quick Starters</Label>
                <div className="flex flex-wrap gap-2">
                  {CUSTOM_STARTERS.map((starter) => (
                    <button
                      key={starter.name}
                      type="button"
                      onClick={() =>
                        updateCustomTheme(starter.config, `Applied "${starter.name}" custom starter`)
                      }
                      className="flex cursor-pointer items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium transition-colors hover:border-primary/50"
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-white/20"
                        style={{
                          background:
                            starter.config.bgType === "gradient"
                              ? `linear-gradient(${starter.config.bgAngle}deg, ${starter.config.bgColor}, ${starter.config.bgGradientTo})`
                              : starter.config.bgColor,
                        }}
                      />
                      {starter.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-5 space-y-5">
              <h3 className="font-semibold tracking-tight">Layout &amp; Background</h3>

              <div>
                <Label className="mb-2 block">Page Layout</Label>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: "center", label: "Centered" },
                      { id: "cover", label: "Cover Banner" },
                      { id: "card", label: "Floating Card" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateCustomTheme({ layout: opt.id }, `Custom layout set to ${opt.label}`)}
                      className={cn(
                        "cursor-pointer rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors",
                        customDraft.layout === opt.id
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border hover:border-primary/40"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label className="mb-2 block">Background Fill</Label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {(
                    [
                      { id: "solid", label: "Solid Color" },
                      { id: "gradient", label: "Gradient" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateCustomTheme({ bgType: opt.id }, `Background set to ${opt.label}`)}
                      className={cn(
                        "cursor-pointer rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors",
                        customDraft.bgType === opt.id
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border hover:border-primary/40"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <ColorField
                    label={customDraft.bgType === "gradient" ? "Gradient Start" : "Background Color"}
                    value={customDraft.bgColor}
                    onChange={(v) => updateCustomTheme({ bgColor: v })}
                    onCommit={(v) => showToast(`Background color updated (${v})`)}
                  />
                  {customDraft.bgType === "gradient" && (
                    <ColorField
                      label="Gradient End"
                      value={customDraft.bgGradientTo}
                      onChange={(v) => updateCustomTheme({ bgGradientTo: v })}
                      onCommit={(v) => showToast(`Gradient end updated (${v})`)}
                    />
                  )}
                </div>

                {customDraft.bgType === "gradient" && (
                  <div className="mt-3">
                    <div className="mb-1 flex justify-between text-xs">
                      <Label>Gradient Angle</Label>
                      <span className="text-muted-foreground">{customDraft.bgAngle}°</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="360"
                      value={customDraft.bgAngle}
                      onChange={(e) => updateCustomTheme({ bgAngle: parseInt(e.target.value, 10) })}
                      onMouseUp={() => showToast(`Gradient angle set to ${customDraft.bgAngle}°`)}
                      onTouchEnd={() => showToast(`Gradient angle set to ${customDraft.bgAngle}°`)}
                      className="w-full cursor-pointer accent-primary"
                    />
                  </div>
                )}
              </div>

              <div>
                <Label className="mb-2 block">Background Pattern</Label>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: "none", label: "None" },
                      { id: "dots", label: "Dots" },
                      { id: "grid", label: "Grid" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateCustomTheme({ pattern: opt.id }, `Background pattern: ${opt.label}`)}
                      className={cn(
                        "cursor-pointer rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors",
                        customDraft.pattern === opt.id
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border hover:border-primary/40"
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {customDraft.layout === "card" && (
                <div className="grid gap-3 border-t border-border pt-4 sm:grid-cols-2">
                  <ColorField
                    label="Card Color"
                    value={customDraft.cardBg}
                    onChange={(v) => updateCustomTheme({ cardBg: v })}
                    onCommit={(v) => showToast(`Card color updated (${v})`)}
                  />
                  <div>
                    <div className="mb-1.5 flex justify-between text-xs">
                      <Label>Card Opacity</Label>
                      <span className="text-muted-foreground">{customDraft.cardOpacity}%</span>
                    </div>
                    <input
                      type="range"
                      min="25"
                      max="100"
                      value={customDraft.cardOpacity}
                      onChange={(e) => updateCustomTheme({ cardOpacity: parseInt(e.target.value, 10) })}
                      onMouseUp={() => showToast(`Card opacity set to ${customDraft.cardOpacity}%`)}
                      onTouchEnd={() => showToast(`Card opacity set to ${customDraft.cardOpacity}%`)}
                      className="w-full cursor-pointer accent-primary"
                    />
                  </div>
                </div>
              )}

              {customDraft.layout === "cover" && (
                <div className="grid gap-3 border-t border-border pt-4 sm:grid-cols-2">
                  <ColorField
                    label="Cover Banner Start"
                    value={customDraft.coverColor}
                    onChange={(v) => updateCustomTheme({ coverColor: v })}
                    onCommit={(v) => showToast(`Cover banner updated (${v})`)}
                  />
                  <ColorField
                    label="Cover Banner End"
                    value={customDraft.coverGradientTo}
                    onChange={(v) => updateCustomTheme({ coverGradientTo: v })}
                    onCommit={(v) => showToast(`Cover banner updated (${v})`)}
                  />
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-border bg-card p-5 space-y-5">
              <h3 className="font-semibold tracking-tight">Text &amp; Button Colors</h3>

              <div className="grid gap-3 sm:grid-cols-3">
                <ColorField
                  label="Text Color"
                  value={customDraft.textColor}
                  onChange={(v) => updateCustomTheme({ textColor: v })}
                  onCommit={(v) => showToast(`Text color updated (${v})`)}
                />
                <ColorField
                  label="Handle / Muted"
                  value={customDraft.mutedColor}
                  onChange={(v) => updateCustomTheme({ mutedColor: v })}
                  onCommit={(v) => showToast(`Muted text updated (${v})`)}
                />
                <ColorField
                  label="Accent / Ring"
                  value={customDraft.accentColor}
                  onChange={(v) => updateCustomTheme({ accentColor: v })}
                  onCommit={(v) => showToast(`Accent color updated (${v})`)}
                />
              </div>

              <div className="grid gap-3 border-t border-border pt-4 sm:grid-cols-2">
                <ColorField
                  label="Button Fill"
                  value={customDraft.buttonBg}
                  onChange={(v) => updateCustomTheme({ buttonBg: v })}
                  onCommit={(v) => showToast(`Button background updated (${v})`)}
                />
                <ColorField
                  label="Button Text"
                  value={customDraft.buttonText}
                  onChange={(v) => updateCustomTheme({ buttonText: v })}
                  onCommit={(v) => showToast(`Button text color updated (${v})`)}
                />
                <ColorField
                  label="Button Border"
                  value={customDraft.buttonBorder}
                  onChange={(v) => updateCustomTheme({ buttonBorder: v })}
                  onCommit={(v) => showToast(`Button border updated (${v})`)}
                />
                <ColorField
                  label="Icon Tile Color"
                  value={customDraft.iconBg}
                  onChange={(v) => updateCustomTheme({ iconBg: v })}
                  onCommit={(v) => showToast(`Icon tile color updated (${v})`)}
                />
              </div>

              <div className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
                <div>
                  <Label className="mb-2 block">Button Shadow</Label>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { id: "none", label: "None" },
                        { id: "soft", label: "Soft" },
                        { id: "glow", label: "Glow" },
                        { id: "hard", label: "Hard 3D" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateCustomTheme({ buttonShadow: opt.id }, `Button shadow: ${opt.label}`)}
                        className={cn(
                          "cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                          customDraft.buttonShadow === opt.id
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border hover:border-primary/40"
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label className="mb-2 block">Button Corners</Label>
                  <div className="flex flex-wrap gap-2">
                    {BUTTON_SHAPE_OPTIONS.map((opt) => {
                      const selected = data.profile.buttonShape === opt.value;
                      return (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => patchProfile({ buttonShape: opt.value }, `Button corners: ${opt.label}`)}
                          className={cn(
                            "cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                            selected
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border hover:border-primary/40"
                          )}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : activeTab === "advanced" ? (
          <div className="space-y-5">
            <div className="rounded-2xl border border-border bg-card p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-semibold tracking-tight">Mobile Design</h2>
                  <p className="text-xs text-muted-foreground">
                    Choose how your page looks on phones (use the Mobile preview toggle on the right).
                  </p>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={resetAdvanced}>
                  <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Reset All
                </Button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {MOBILE_LAYOUT_OPTIONS.map((opt) => {
                  const selected = (data.profile.mobileLayout || "stack") === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => patchProfile({ mobileLayout: opt.id }, `Mobile design set to ${opt.label}`)}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-left transition-all",
                        selected
                          ? "border-primary bg-primary/10 shadow-sm"
                          : "border-border hover:border-primary/40"
                      )}
                    >
                      <MobileLayoutDiagram id={opt.id} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-semibold">{opt.label}</p>
                          {selected && (
                            <span className="shrink-0 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">
                              Active
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-muted-foreground">{opt.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-5 space-y-5">
              <div>
                <h2 className="font-semibold tracking-tight">Desktop Design</h2>
                <p className="text-xs text-muted-foreground">
                  Choose a separate layout for large screens (switch preview to Desktop to inspect it live).
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {DESKTOP_LAYOUT_OPTIONS.map((opt) => {
                  const selected = (data.profile.desktopLayout || "split") === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => patchProfile({ desktopLayout: opt.id }, `Desktop design set to ${opt.label}`)}
                      className={cn(
                        "cursor-pointer rounded-xl border p-3 text-left transition-all",
                        selected
                          ? "border-primary bg-primary/10 shadow-sm"
                          : "border-border hover:border-primary/40"
                      )}
                    >
                      <DesktopLayoutDiagram id={opt.id} />
                      <div className="flex items-center justify-between gap-1.5">
                        <p className="truncate text-sm font-semibold">{opt.label}</p>
                        {selected && (
                          <span className="shrink-0 rounded-full bg-primary px-1.5 py-0.5 text-[9px] font-semibold text-primary-foreground">
                            Active
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>

              {!["centered", "minimal-dir", "wide-cards"].includes(data.profile.desktopLayout || "split") && (
                <div>
                  <Label className="mb-2 block">Desktop Link Columns</Label>
                  <div className="flex flex-wrap gap-2">
                    {DESKTOP_COL_OPTIONS.map((opt) => {
                      const selected = data.profile.cardColumns === opt.value;
                      return (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => patchProfile({ cardColumns: opt.value }, `Desktop link columns: ${opt.label}`)}
                          className={cn(
                            "cursor-pointer rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors",
                            selected
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border hover:border-primary/40"
                          )}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-border bg-card p-5 space-y-5">
              <h2 className="font-semibold tracking-tight">Typography &amp; Avatar</h2>
              <div>
                <Label className="mb-2 block">Font Family</Label>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {PROFILE_FONT_OPTIONS.map((font) => {
                    const selected = (data.profile.fontFamily || "") === font.id;
                    return (
                      <button
                        key={font.label}
                        type="button"
                        onClick={() => patchProfile({ fontFamily: font.id }, `Font updated to ${font.label}`)}
                        className={cn(
                          "cursor-pointer rounded-xl border px-3 py-2.5 text-left transition-all",
                          selected
                            ? "border-primary bg-primary/10"
                            : "border-border hover:border-primary/40"
                        )}
                      >
                        <span
                          className="block text-lg font-bold leading-none"
                          style={{ fontFamily: font.id ? `'${font.id}', sans-serif` : currentTheme.font }}
                        >
                          {font.preview}
                        </span>
                        <span className="mt-1.5 block truncate text-xs font-medium">{font.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <Label className="mb-2 block">Avatar Shape</Label>
                <div className="flex flex-wrap gap-2">
                  {AVATAR_SHAPE_OPTIONS.map((opt) => {
                    const selected = (data.profile.avatarShape || "circle") === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => patchProfile({ avatarShape: opt.value }, `Avatar shape set to ${opt.label}`)}
                        className={cn(
                          "cursor-pointer rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors",
                          selected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border hover:border-primary/40"
                        )}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-5 space-y-5">
              <h2 className="font-semibold tracking-tight">Buttons &amp; Effects</h2>
              <div>
                <Label className="mb-2 block">Button Corners</Label>
                <div className="flex flex-wrap gap-2">
                  {BUTTON_SHAPE_OPTIONS.map((opt) => {
                    const selected = data.profile.buttonShape === opt.value;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => patchProfile({ buttonShape: opt.value }, `Button corners: ${opt.label}`)}
                        className={cn(
                          "cursor-pointer rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors",
                          selected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border hover:border-primary/40"
                        )}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <Label className="mb-2 block">Button Surface Style</Label>
                <div className="flex flex-wrap gap-2">
                  {BUTTON_STYLE_OPTIONS.map((opt) => {
                    const selected = (data.profile.buttonStyle || "default") === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => patchProfile({ buttonStyle: opt.value }, `Button surface: ${opt.label}`)}
                        className={cn(
                          "cursor-pointer rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors",
                          selected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border hover:border-primary/40"
                        )}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <Label className="mb-2 block">Background Overlay Effect</Label>
                <div className="flex flex-wrap gap-2">
                  {BG_EFFECT_OPTIONS.map((opt) => {
                    const selected = (data.profile.backgroundStyle || "solid") === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => patchProfile({ backgroundStyle: opt.value }, `Overlay effect: ${opt.label}`)}
                        className={cn(
                          "cursor-pointer rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors",
                          selected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border hover:border-primary/40"
                        )}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <Label>Custom Accent Color</Label>
                  {data.profile.accentColor && (
                    <button
                      type="button"
                      onClick={() => patchProfile({ accentColor: "" }, "Custom accent color cleared")}
                      className="cursor-pointer text-xs text-muted-foreground hover:text-foreground"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <div className="flex gap-2">
                  <div className="relative shrink-0">
                    <input
                      type="color"
                      value={data.profile.accentColor?.startsWith("#") ? data.profile.accentColor.slice(0, 7) : currentTheme.accent}
                      onChange={(e) => patchProfile({ accentColor: e.target.value })}
                      onBlur={(e) => showToast(`Accent color updated (${e.target.value})`)}
                      className="absolute inset-0 h-9 w-12 cursor-pointer opacity-0"
                      title="Choose accent color"
                    />
                    <div
                      className="flex h-9 w-12 items-center justify-center rounded-md border border-input shadow-sm"
                      style={{ background: data.profile.accentColor || currentTheme.accent }}
                    />
                  </div>
                  <Input
                    placeholder={`Theme default (${currentTheme.accent})`}
                    value={data.profile.accentColor || ""}
                    onChange={(e) => patchProfile({ accentColor: e.target.value })}
                    onBlur={(e) => e.target.value && showToast(`Accent color updated (${e.target.value})`)}
                  />
                </div>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  {["#2563eb", "#06b6d4", "#7c3aed", "#f43f5e", "#10b981", "#f59e0b", "#000000"].map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => patchProfile({ accentColor: hex }, `Accent color set to ${hex}`)}
                      className={cn(
                        "h-6 w-6 cursor-pointer rounded-full border transition-transform hover:scale-110",
                        data.profile.accentColor?.toLowerCase() === hex
                          ? "border-foreground ring-2 ring-primary/50 ring-offset-1 ring-offset-background"
                          : "border-white/20"
                      )}
                      style={{ background: hex }}
                      title={`Use ${hex}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {activeTab === "colors" ? (
            filteredThemes.map((theme) => {
              const active = data.themeId === theme.id && !data.profile.customBg && !customDraft.enabled;
              return (
                <button
                  key={theme.id}
                  onClick={() => selectTheme(theme.id)}
                  className={cn(
                    "group relative cursor-pointer overflow-hidden rounded-2xl border-2 text-left transition-all",
                    active
                      ? "border-primary shadow-lg shadow-primary/20"
                      : "border-border hover:border-primary/40"
                  )}
                >
                  <div className="h-56 overflow-hidden">
                    <MiniProfile
                      profile={SAMPLE}
                      themeId={theme.id}
                      label={`${theme.name} theme preview`}
                      compact
                      frame={false}
                      className="pointer-events-none h-[17rem] w-full transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-border bg-card px-3 py-2.5">
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">{theme.name}</span>
                      <span className="block truncate text-[11px] text-muted-foreground">{theme.tag}</span>
                    </span>
                    {active && (
                      <span className="brand-gradient flex h-5 w-5 shrink-0 items-center justify-center rounded-full">
                        <Check className="h-3 w-3 text-white" />
                      </span>
                    )}
                  </div>
                </button>
              );
            })
          ) : activeTab === "my_images" ? (
            <>
              {(!data.profile.uploadedBgImages || data.profile.uploadedBgImages.length < 5) && (
                <label className="group relative cursor-pointer overflow-hidden rounded-2xl border-2 border-dashed border-border text-left transition-all hover:border-primary/50 hover:bg-muted/50">
                  <input
                    type="file"
                    accept="image/jpeg, image/png, image/webp"
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                  <div className="flex h-32 flex-col items-center justify-center gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary">
                      <Upload className="h-5 w-5" />
                    </div>
                    <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground">
                      Upload New Image
                    </span>
                  </div>
                  <div className="flex items-center justify-between bg-card px-3 py-2.5 border-t border-border/50">
                    <span className="text-sm font-medium">
                      {(data.profile.uploadedBgImages?.length || 0)} / 5 Uploads
                    </span>
                  </div>
                </label>
              )}

              {data.profile.uploadedBgImages?.map((imgUrl, idx) => {
                const isActive = data.profile.customBg?.includes(imgUrl);
                return (
                  <div
                    key={idx}
                    role="button"
                    tabIndex={0}
                    onClick={() => selectImage(imgUrl, `Upload ${idx + 1}`)}
                    className={cn(
                      "group relative cursor-pointer overflow-hidden rounded-2xl border-2 text-left transition-all",
                      isActive
                        ? "border-primary shadow-lg shadow-primary/20"
                        : "border-border hover:border-primary/40"
                    )}
                  >
                    <div
                      className="h-32 bg-cover bg-center"
                      style={{ backgroundImage: `url('${imgUrl}')` }}
                    />
                    <button
                      onClick={(e) => deleteUploadedImage(e, idx)}
                      className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur transition-all hover:bg-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    <div className="flex items-center justify-between bg-card px-3 py-2.5">
                      <span className="text-sm font-medium">Upload {idx + 1}</span>
                      {isActive && (
                        <span className="brand-gradient flex h-5 w-5 items-center justify-center rounded-full">
                          <Check className="h-3 w-3 text-white" />
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </>
          ) : (
            IMAGE_BACKGROUNDS.map((img) => {
                const isActiveImage = data.profile.customBg?.includes(img.url);
                return (
                  <button
                    key={img.id}
                    onClick={() => selectImage(img.url, img.name)}
                    className={cn(
                      "group relative cursor-pointer overflow-hidden rounded-2xl border-2 text-left transition-all",
                      isActiveImage
                        ? "border-primary shadow-lg shadow-primary/20"
                        : "border-border hover:border-primary/40"
                    )}
                  >
                    <div
                      className="h-32 bg-cover bg-center"
                      style={{ backgroundImage: `url('${img.url}')` }}
                    />
                    <div className="flex items-center justify-between bg-card px-3 py-2.5">
                      <span className="text-sm font-medium">{img.name}</span>
                      {isActiveImage && (
                        <span className="brand-gradient flex h-5 w-5 items-center justify-center rounded-full">
                          <Check className="h-3 w-3 text-white" />
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
          )}
        </div>
        )}

        {(activeTab === "images" || activeTab === "my_images") && (
          <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
            <h2 className="font-semibold tracking-tight">Image Adjustments</h2>
            
            <div className="space-y-4 pt-2">
              <div>
                <div className="flex justify-between mb-1.5">
                  <Label>Background Dimming</Label>
                  <span className="text-xs text-muted-foreground">{data.profile.bgOpacity || 0}%</span>
                </div>
                <input 
                  type="range" 
                  min="0" max="100" 
                  className="w-full cursor-pointer accent-primary" 
                  value={data.profile.bgOpacity || 0}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    update(p => ({...p, profile: {...p.profile, bgOpacity: val}}));
                    notifyDebounced(`Background dimming set to ${val}%`);
                  }}
                />
                <p className="mt-1.5 text-xs text-muted-foreground">Darken images to make white text easier to read.</p>
              </div>
              
              <div>
                <div className="flex justify-between mb-1.5">
                  <Label>Background Blur</Label>
                  <span className="text-xs text-muted-foreground">{data.profile.bgBlur || 0}px</span>
                </div>
                <input 
                  type="range" 
                  min="0" max="20" 
                  className="w-full cursor-pointer accent-primary" 
                  value={data.profile.bgBlur || 0}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    update(p => ({...p, profile: {...p.profile, bgBlur: val}}));
                    notifyDebounced(`Background blur set to ${val}px`);
                  }}
                />
              </div>
              
              <div className="pt-2">
                <div className="flex justify-between mb-1.5">
                  <Label>Manual X Position (Left/Right)</Label>
                  <span className="text-xs text-muted-foreground">
                    {(() => {
                      const v = parseInt(data.profile.bgPosition?.split(' ')[0] || "50");
                      return isNaN(v) ? 50 : v;
                    })()}%
                  </span>
                </div>
                <input 
                  type="range" 
                  min="0" max="100" 
                  className="w-full cursor-pointer accent-primary" 
                  value={(() => {
                    const v = parseInt(data.profile.bgPosition?.split(' ')[0] || "50");
                    return isNaN(v) ? 50 : v;
                  })()}
                  onChange={(e) => {
                    const y = data.profile.bgPosition?.split(' ')[1] || "50%";
                    update(p => ({...p, profile: {...p.profile, bgPosition: `${e.target.value}% ${y}`}}));
                    notifyDebounced(`Image horizontal position set to ${e.target.value}%`);
                  }}
                />
              </div>
              
              <div className="pt-2">
                <div className="flex justify-between mb-1.5">
                  <Label>Manual Y Position (Up/Down)</Label>
                  <span className="text-xs text-muted-foreground">
                    {(() => {
                      const v = parseInt(data.profile.bgPosition?.split(' ')[1] || "50");
                      return isNaN(v) ? 50 : v;
                    })()}%
                  </span>
                </div>
                <input 
                  type="range" 
                  min="0" max="100" 
                  className="w-full cursor-pointer accent-primary" 
                  value={(() => {
                    const v = parseInt(data.profile.bgPosition?.split(' ')[1] || "50");
                    return isNaN(v) ? 50 : v;
                  })()}
                  onChange={(e) => {
                    const x = data.profile.bgPosition?.split(' ')[0] || "50%";
                    update(p => ({...p, profile: {...p.profile, bgPosition: `${x} ${e.target.value}%`}}));
                    notifyDebounced(`Image vertical position set to ${e.target.value}%`);
                  }}
                />
              </div>

              <div className="pt-2">
                <Label>Custom Text Color</Label>
                <div className="mt-1.5 flex gap-2">
                  <div className="relative shrink-0">
                    <input 
                      type="color" 
                      value={data.profile.customColor?.startsWith("#") ? data.profile.customColor.slice(0, 7) : "#ffffff"}
                      onChange={(e) => update(p => ({...p, profile: {...p.profile, customColor: e.target.value}}))}
                      onBlur={(e) => showToast(`Custom text color updated (${e.target.value})`)}
                      className="absolute inset-0 h-9 w-12 cursor-pointer opacity-0"
                      title="Choose color"
                    />
                    <div 
                      className="flex h-9 w-12 items-center justify-center rounded-md border border-input shadow-sm"
                      style={{ background: data.profile.customColor || "#ffffff" }}
                    />
                  </div>
                  <Input 
                    placeholder="e.g. #ffffff or white" 
                    value={data.profile.customColor || ""}
                    onChange={(e) => update(p => ({...p, profile: {...p.profile, customColor: e.target.value}}))}
                    onBlur={(e) => e.target.value && showToast(`Custom text color updated (${e.target.value})`)}
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <PreviewFrame data={data} />
      </div>
    </div>
  );
}
