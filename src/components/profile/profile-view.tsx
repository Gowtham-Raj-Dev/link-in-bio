"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Globe, MapPin, ShieldCheck, Sparkles } from "lucide-react";
import { Icon } from "@/components/ui/icon";
import { BrandIcon } from "@/components/brand/brand-icon";
import { getTheme, PROFILE_FONTS_URL, SHAPE_RADIUS, type Theme } from "@/lib/themes";
import { SOCIAL_PLATFORMS } from "@/lib/constants";
import { withProtocol } from "@/lib/utils";
import { getFirebaseDb } from "@/lib/firebase";
import { doc, setDoc, increment } from "firebase/firestore";
import { BackgroundEffects } from "./background-effects";
import type { AppData, CustomThemeConfig, SocialPlatform } from "@/lib/types";

interface ProfileViewProps {
  data: AppData;
  /** Disable interactions/animation for previews. */
  preview?: boolean;
  /** Preview device frame mode when preview=true. */
  previewDevice?: "mobile" | "desktop";
  /** ID of the scroll container to use as root for IntersectionObserver. Defaults to null (window). */
  scrollRootId?: string;
}

function embedFor(url: string): string | null {
  if (!url) return null;
  try {
    const u = new URL(url.startsWith("http") ? url : `https://${url}`);
    if (u.hostname.includes("youtube.com") && u.searchParams.get("v")) {
      return `https://www.youtube.com/embed/${u.searchParams.get("v")}`;
    }
    if (u.hostname.includes("youtu.be")) {
      return `https://www.youtube.com/embed/${u.pathname.slice(1)}`;
    }
    if (u.hostname.includes("spotify.com")) {
      return `https://open.spotify.com/embed${u.pathname}`;
    }
  } catch {
    // not a URL
  }
  return null;
}

function isLightHex(color: string): boolean {
  const m = color.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return false;
  let hex = m[1];
  if (hex.length === 3) {
    hex = hex.split("").map((c) => c + c).join("");
  }
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.58;
}

function hexToRgba(hex: string, alpha: number): string {
  const m = hex.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return hex;
  let h = m[1];
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function resolveCustomTheme(base: Theme, ct: CustomThemeConfig): Theme {
  const background =
    ct.bgType === "gradient"
      ? `linear-gradient(${ct.bgAngle}deg, ${ct.bgColor} 0%, ${ct.bgGradientTo} 100%)`
      : ct.bgColor;

  const isLightText = isLightHex(ct.textColor);
  const dotColor = isLightText ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.14)";
  const gridColor = isLightText ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.07)";
  const pattern =
    ct.pattern === "dots"
      ? `radial-gradient(${dotColor} 1px, transparent 1.2px)`
      : ct.pattern === "grid"
        ? `linear-gradient(${gridColor} 1px, transparent 1px), linear-gradient(90deg, ${gridColor} 1px, transparent 1px)`
        : undefined;

  const buttonShadow =
    ct.buttonShadow === "soft"
      ? "0 10px 24px -14px rgba(0,0,0,0.35)"
      : ct.buttonShadow === "glow"
        ? `0 0 22px -6px ${ct.accentColor}`
        : ct.buttonShadow === "hard"
          ? `4px 4px 0 ${ct.buttonBorder}`
          : undefined;

  return {
    ...base,
    tag: isLightHex(ct.bgColor) ? "Light" : "Dark",
    layout: ct.layout,
    background,
    pattern,
    cover: `linear-gradient(125deg, ${ct.coverColor} 0%, ${ct.coverGradientTo} 100%)`,
    card: hexToRgba(ct.cardBg, Math.max(0.15, Math.min(1, ct.cardOpacity / 100))),
    cardBorder: `1px solid ${hexToRgba(ct.buttonBorder, 0.45)}`,
    text: ct.textColor,
    muted: ct.mutedColor,
    buttonBg: ct.buttonBg,
    buttonText: ct.buttonText,
    buttonBorder: ct.buttonShadow === "hard" ? `2px solid ${ct.buttonBorder}` : `1px solid ${ct.buttonBorder}`,
    buttonShadow,
    iconBg: ct.iconBg,
    accent: ct.accentColor,
    avatarRing: `0 0 0 3px ${ct.accentColor}`,
  };
}

/** Renders the public-facing bio page. Shared by /u/[username] and previews. */
export function ProfileView({ data, preview = false, previewDevice = "mobile" }: ProfileViewProps) {
  const baseTheme = getTheme(data.themeId);
  const { profile, links, socials, settings } = data;
  const theme = profile.customTheme?.enabled
    ? resolveCustomTheme(baseTheme, profile.customTheme)
    : baseTheme;
  const target = settings.openLinksInNewTab ? "_blank" : undefined;

  const activeSocials = SOCIAL_PLATFORMS.filter(
    (s) => socials[s.key as SocialPlatform]
  );

  // A custom photo or colour replaces the theme background. The cover banner
  // would clash with a photo, so those pages fall back to the centred layout.
  let bgValue = profile.customBg || theme.background;
  if (bgValue.includes("url(") && bgValue.includes(" center/cover no-repeat fixed")) {
    bgValue = bgValue.replace(" center/cover no-repeat fixed", "");
  }
  const hasCustomBg = Boolean(profile.customBg);
  const isUrlBg = bgValue.includes("url(");
  const layout = theme.layout === "cover" && hasCustomBg ? "center" : theme.layout;

  const allowDesktop = !preview || previewDevice === "desktop";
  const isPreviewDesktop = Boolean(preview && previewDevice === "desktop");
  const isPreviewMobile = Boolean(preview && previewDevice === "mobile");

  /** Apply desktop utility classes cleanly both in simulated Desktop Preview and live >= lg screens. */
  const d = (deskCls: string, lgCls: string) =>
    !allowDesktop ? "" : isPreviewDesktop ? deskCls : lgCls;
  /** Visible ONLY in Mobile Preview or live < lg viewports. */
  const mobileOnlyVis = isPreviewDesktop ? "hidden" : allowDesktop ? "lg:hidden" : "";
  /** Visible ONLY in Desktop Preview or live >= lg viewports. */
  const desktopOnlyVis = !allowDesktop ? "hidden" : isPreviewDesktop ? "" : "hidden lg:flex";
  const desktopBlockVis = !allowDesktop ? "hidden" : isPreviewDesktop ? "block" : "hidden lg:block";

  const desktopMode = allowDesktop ? profile.desktopLayout || "split" : "centered";
  const mobileMode = profile.mobileLayout || "stack";

  const isDesktopSplit = allowDesktop && desktopMode === "split";
  const isDesktopBento = allowDesktop && desktopMode === "bento";
  const isDesktopSidebar = allowDesktop && desktopMode === "sidebar";
  const isDesktopMagazine = allowDesktop && desktopMode === "magazine";
  const isDesktopCentered = !allowDesktop || desktopMode === "centered";
  const isDesktopLeftAligned = isDesktopSplit || isDesktopSidebar;

  const mobileActive = !isPreviewDesktop;
  const isMobileCompact = mobileActive && mobileMode === "compact";
  const isMobileCards = mobileActive && mobileMode === "cards";
  const isMobileBanner = mobileActive && mobileMode === "banner";
  const isMobilePills = mobileActive && mobileMode === "pills";
  const isMobileSplitAvatar = mobileActive && mobileMode === "split-avatar";
  const isMobileMinimal = mobileActive && mobileMode === "list-minimal";
  const isMobileShowcase = mobileActive && mobileMode === "showcase";

  const textColor = (hasCustomBg && profile.customColor) || theme.text;
  const mutedColor = hasCustomBg && profile.customColor ? textColor : theme.muted;
  const accent = profile.accentColor || theme.accent;
  // Determine surface brightness from text luminance so "New" light themes (Candy, Pop, Paper & Ink) work correctly.
  const isLightTheme = !isLightHex(textColor);

  const shape = profile.buttonShape || theme.shape;
  const radius = SHAPE_RADIUS[shape];
  const buttonStyleMode = profile.buttonStyle || "default";

  let btnBg = theme.buttonBg;
  let btnText = hasCustomBg && theme.buttonBg === "transparent" ? textColor : theme.buttonText;
  let btnBorder = hasCustomBg && theme.buttonBg === "transparent" ? `1px solid ${textColor}` : theme.buttonBorder;
  let btnShadow = theme.buttonShadow;
  let iconBg = theme.iconBg;
  let blur = theme.glass ? "blur(14px)" : undefined;

  if (buttonStyleMode === "solid") {
    const lightAccent = isLightHex(accent);
    btnBg = accent;
    btnText = lightAccent ? "#111111" : "#ffffff";
    btnBorder = `1px solid ${accent}`;
    btnShadow = `0 10px 24px -14px ${accent}`;
    iconBg = lightAccent ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.18)";
    blur = undefined;
  } else if (buttonStyleMode === "glass") {
    btnBg = isLightTheme ? "rgba(255,255,255,0.62)" : "rgba(255,255,255,0.10)";
    btnText = textColor;
    btnBorder = isLightTheme ? "1px solid rgba(0,0,0,0.08)" : "1px solid rgba(255,255,255,0.18)";
    btnShadow = "0 8px 24px -14px rgba(0,0,0,0.22)";
    iconBg = isLightTheme ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.14)";
    blur = "blur(16px)";
  } else if (buttonStyleMode === "outline") {
    const stroke = profile.accentColor || (hasCustomBg ? textColor : theme.text);
    btnBg = "transparent";
    btnText = textColor;
    btnBorder = `1.5px solid ${stroke}`;
    btnShadow = undefined;
    iconBg = "transparent";
    blur = undefined;
  }

  const bodyFont = profile.fontFamily ? `'${profile.fontFamily}', ${theme.font}` : theme.font;
  const headingFont = profile.fontFamily ? bodyFont : theme.headingFont || theme.font;
  const avatarRoundedClass = profile.avatarShape === "rounded" ? "rounded-3xl" : "rounded-full";
  const avatarRingStyle = profile.accentColor
    ? `0 0 0 3px ${profile.accentColor}`
    : theme.avatarRing;

  const Wrapper = preview ? "div" : motion.div;
  const itemProps = (i: number) =>
    preview
      ? {}
      : {
          initial: { opacity: 0, y: 14 },
          animate: { opacity: 1, y: 0 },
          transition: { delay: 0.08 + i * 0.05, duration: 0.4 },
        };

  const handleLinkClick = (id: string) => {
    if (preview || !profile.username) return;
    try {
      const db = getFirebaseDb();
      if (db) {
        const viewsRef = doc(db, "analytics", profile.username);
        setDoc(
          viewsRef,
          { clicks: increment(1), linkClicks: { [id]: increment(1) } },
          { merge: true }
        ).catch(console.error);
      }
    } catch {
      // ignore
    }
  };

  const initials = (profile.displayName || profile.username || "U")
    .split(/\s+/)
    .map((w) => w.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const renderAvatar = (sizeCls: string) =>
    profile.avatar ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={profile.avatar}
        alt={profile.displayName || "Profile photo"}
        className={`${sizeCls} shrink-0 ${avatarRoundedClass} object-cover`}
        style={{ boxShadow: avatarRingStyle }}
      />
    ) : (
      <div
        className={`${sizeCls} flex shrink-0 items-center justify-center ${avatarRoundedClass} text-2xl font-bold ${
          isDesktopLeftAligned || isDesktopMagazine || isDesktopBento ? d("text-3xl", "lg:text-3xl") : ""
        }`}
        style={{
          boxShadow: avatarRingStyle,
          background: iconBg === "transparent" ? btnBg : iconBg,
          color: buttonStyleMode === "solid" ? btnText : accent === textColor ? textColor : accent,
          fontFamily: headingFont,
        }}
      >
        {initials}
      </div>
    );

  const avatarSize =
    layout === "cover"
      ? isDesktopLeftAligned
        ? `h-24 w-24 ${d("h-28 w-28", "lg:h-28 lg:w-28")}`
        : "h-24 w-24"
      : isMobileCompact || isMobileSplitAvatar
        ? `h-14 w-14 ${d(
            isDesktopLeftAligned || isDesktopMagazine ? "h-28 w-28" : "h-[88px] w-[88px]",
            isDesktopLeftAligned || isDesktopMagazine ? "lg:h-28 lg:w-28" : "lg:h-[88px] lg:w-[88px]"
          )}`
        : isDesktopLeftAligned || isDesktopMagazine
          ? `h-[88px] w-[88px] ${d("h-28 w-28", "lg:h-28 lg:w-28")}`
          : "h-[88px] w-[88px]";

  const surfaceCardBg = isLightTheme ? "rgba(255,255,255,0.68)" : "rgba(255,255,255,0.06)";
  const surfaceBorderColor = isLightTheme ? "rgba(0,0,0,0.09)" : "rgba(255,255,255,0.12)";
  const subtleDividerColor = isLightTheme ? "rgba(0,0,0,0.11)" : "rgba(255,255,255,0.14)";

  const socialButtons = settings.showSocialIcons && activeSocials.length > 0 && (
    <div
      className={`mt-5 flex flex-wrap gap-2.5 ${
        isMobileSplitAvatar ? `justify-start ${d(isDesktopLeftAligned ? "justify-start" : "justify-center", isDesktopLeftAligned ? "lg:justify-start" : "lg:justify-center")}` : isMobileCompact ? `justify-start ${d(isDesktopLeftAligned ? "justify-start" : "justify-center", isDesktopLeftAligned ? "lg:justify-start" : "lg:justify-center")}` : isDesktopLeftAligned ? `justify-center ${d("justify-start", "lg:justify-start")}` : "justify-center"
      } ${
        isMobilePills ? `rounded-full px-3 py-1.5 ${d("rounded-none px-0 py-0 bg-transparent border-0", "lg:rounded-none lg:px-0 lg:py-0")}` : ""
      }`}
      style={
        isMobilePills && !isPreviewDesktop
          ? { background: surfaceCardBg, border: `1px solid ${surfaceBorderColor}` }
          : undefined
      }
    >
      {activeSocials.map((s) => (
        <a
          key={s.key}
          href={withProtocol(socials[s.key as SocialPlatform]!)}
          target={target}
          rel="noopener noreferrer"
          onClick={() => handleLinkClick(s.key)}
          aria-label={s.label}
          className="flex h-10 w-10 items-center justify-center rounded-full transition-transform duration-200 hover:-translate-y-0.5"
          style={{
            background: btnBg,
            color: btnText,
            border: btnBorder,
            backdropFilter: blur,
            WebkitBackdropFilter: blur,
          }}
        >
          <BrandIcon name={s.key} className="h-[18px] w-[18px]" />
        </a>
      ))}
    </div>
  );

  const metaLinks = (profile.location || profile.website) && (
    <div
      className={`mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium ${
        isMobileSplitAvatar || isMobileCompact
          ? `justify-start ${d(isDesktopLeftAligned || isDesktopBento ? "justify-start" : "justify-center", isDesktopLeftAligned || isDesktopBento ? "lg:justify-start" : "lg:justify-center")}`
          : isDesktopLeftAligned || isDesktopBento
            ? `justify-center ${d("justify-start", "lg:justify-start")}`
            : "justify-center"
      }`}
      style={{ color: mutedColor }}
    >
      {profile.location && (
        <span className="inline-flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5" />
          {profile.location}
        </span>
      )}
      {profile.website && (
        <a
          href={withProtocol(profile.website)}
          target={target}
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 underline-offset-2 hover:underline"
        >
          <Globe className="h-3.5 w-3.5" />
          {profile.website.replace(/^https?:\/\/(www\.)?/, "")}
        </a>
      )}
    </div>
  );

  // Desktop Bento Banner Header (rendered exclusively on desktop viewport for bento mode)
  const bentoDesktopHeader = isDesktopBento && (
    <div
      className={`${desktopOnlyVis} w-full items-center justify-between gap-8 rounded-3xl p-7`}
      style={{
        background: theme.card || surfaceCardBg,
        border: theme.cardBorder || `1px solid ${surfaceBorderColor}`,
        boxShadow: isLightTheme ? "0 18px 40px -24px rgba(0,0,0,0.14)" : "0 24px 48px -28px rgba(0,0,0,0.55)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
      }}
    >
      <div className="flex min-w-0 flex-1 items-center gap-6">
        {renderAvatar("h-24 w-24")}
        <div className="min-w-0 flex-1 text-left">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[32px] font-bold leading-tight tracking-tight" style={{ fontFamily: headingFont }}>
              {profile.displayName || "Your Name"}
            </h1>
            {profile.username && (
              <span
                className="rounded-full px-2.5 py-0.5 text-xs font-semibold"
                style={{ background: btnBg, color: btnText, border: btnBorder }}
              >
                @{profile.username}
              </span>
            )}
          </div>
          {profile.bio && (
            <p className="mt-2 max-w-xl whitespace-pre-line text-[14.5px] leading-relaxed opacity-90">
              {profile.bio}
            </p>
          )}
          {metaLinks}
        </div>
      </div>
      {settings.showSocialIcons && activeSocials.length > 0 && (
        <div className="flex max-w-[220px] shrink-0 flex-wrap justify-end gap-2">
          {activeSocials.map((s) => (
            <a
              key={s.key}
              href={withProtocol(socials[s.key as SocialPlatform]!)}
              target={target}
              rel="noopener noreferrer"
              onClick={() => handleLinkClick(s.key)}
              aria-label={s.label}
              className="flex h-10 w-10 items-center justify-center rounded-2xl transition-transform duration-200 hover:-translate-y-0.5"
              style={{
                background: btnBg,
                color: btnText,
                border: btnBorder,
                backdropFilter: blur,
                WebkitBackdropFilter: blur,
              }}
            >
              <BrandIcon name={s.key} className="h-[18px] w-[18px]" />
            </a>
          ))}
        </div>
      )}
    </div>
  );

  const standardHeader = (
    <div
      className={`flex flex-col ${isDesktopBento ? mobileOnlyVis : ""} ${
        isMobileSplitAvatar
          ? `w-full items-start rounded-2xl border p-4 text-left ${d(
              "rounded-none border-0 bg-transparent p-0",
              "lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0"
            )} ${isDesktopLeftAligned ? d("items-start text-left", "lg:items-start lg:text-left") : d("items-center text-center", "lg:items-center lg:text-center")}`
          : isMobileCompact
            ? `w-full items-start text-left ${isDesktopLeftAligned ? d("items-start text-left", "lg:items-start lg:text-left") : d("items-center text-center", "lg:items-center lg:text-center")}`
            : `items-center text-center ${isDesktopLeftAligned ? d("items-start text-left", "lg:items-start lg:text-left") : ""}`
      } ${isDesktopMagazine ? d("border-b pb-9", "lg:border-b lg:pb-9") : ""}`}
      style={{
        ...(isMobileSplitAvatar && !isPreviewDesktop
          ? { background: theme.card || surfaceCardBg, borderColor: surfaceBorderColor }
          : {}),
        ...(isDesktopMagazine && (isPreviewDesktop || allowDesktop)
          ? { borderBottomColor: subtleDividerColor }
          : {}),
      }}
    >
      {isDesktopMagazine && profile.username && (
        <span
          className={`${desktopOnlyVis} mb-3 items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em]`}
          style={{ background: btnBg, color: btnText, border: btnBorder }}
        >
          @{profile.username}
        </span>
      )}

      {isMobileSplitAvatar || isMobileCompact ? (
        <div
          className={`flex w-full items-center gap-3.5 ${d(
            isDesktopLeftAligned ? "flex-col items-start gap-0" : "flex-col items-center gap-0",
            isDesktopLeftAligned ? "lg:flex-col lg:items-start lg:gap-0" : "lg:flex-col lg:items-center lg:gap-0"
          )}`}
        >
          {layout === "cover" ? (
            <div className={isDesktopLeftAligned ? `-mt-10 ${d("-mt-16", "lg:-mt-16")}` : "-mt-10"}>
              {renderAvatar(avatarSize)}
            </div>
          ) : isMobileBanner ? (
            <div className={`-mt-12 ${d("mt-0", "lg:mt-0")}`}>{renderAvatar(avatarSize)}</div>
          ) : (
            renderAvatar(avatarSize)
          )}
          <div className="min-w-0 flex-1">
            <h1
              className={`text-[20px] font-bold leading-tight tracking-tight ${d(
                isDesktopLeftAligned
                  ? "mt-4 text-[32px]"
                  : isDesktopMagazine
                    ? "mt-3 text-[44px]"
                    : "mt-4 text-[26px]",
                isDesktopLeftAligned
                  ? "lg:mt-4 lg:text-[32px]"
                  : isDesktopMagazine
                    ? "lg:mt-3 lg:text-[44px]"
                    : "lg:mt-4 lg:text-[26px]"
              )}`}
              style={{ fontFamily: headingFont }}
            >
              {profile.displayName || "Your Name"}
            </h1>
            {profile.username && (
              <p className="mt-0.5 truncate text-xs font-medium sm:text-sm" style={{ color: mutedColor }}>
                @{profile.username}
              </p>
            )}
          </div>
        </div>
      ) : (
        <>
          {layout === "cover" ? (
            <div className={isDesktopLeftAligned ? `-mt-12 ${d("-mt-16", "lg:-mt-16")}` : "-mt-12"}>
              {renderAvatar(avatarSize)}
            </div>
          ) : isMobileBanner ? (
            <div className={`-mt-12 ${d("mt-0", "lg:mt-0")}`}>{renderAvatar(avatarSize)}</div>
          ) : (
            renderAvatar(avatarSize)
          )}

          <h1
            className={`mt-4 text-[25px] font-bold leading-tight tracking-tight ${
              isDesktopLeftAligned
                ? d("text-[32px]", "lg:text-[32px]")
                : isDesktopMagazine
                  ? d("mt-2 text-[44px]", "lg:mt-2 lg:text-[44px]")
                  : ""
            }`}
            style={{ fontFamily: headingFont }}
          >
            {profile.displayName || "Your Name"}
          </h1>
          {profile.username && !isDesktopMagazine && (
            <p className="mt-0.5 text-sm font-medium" style={{ color: mutedColor }}>
              @{profile.username}
            </p>
          )}
        </>
      )}

      {profile.bio && (
        <p
          className={`mt-2.5 max-w-[22rem] whitespace-pre-line text-[14px] leading-relaxed opacity-90 ${
            isDesktopLeftAligned
              ? d("text-[15px]", "lg:text-[15px]")
              : isDesktopMagazine
                ? d("max-w-xl text-base", "lg:max-w-xl lg:text-base")
                : ""
          }`}
        >
          {profile.bio}
        </p>
      )}
      {metaLinks}
      {socialButtons}
    </div>
  );

  const header = (
    <>
      {bentoDesktopHeader}
      {standardHeader}
    </>
  );

  const linkCount = links.filter((l) => l.type !== "header").length;
  const useDesktopTwoCols =
    allowDesktop &&
    !isDesktopCentered &&
    !isDesktopBento &&
    (profile.cardColumns === 2 ||
      (profile.cardColumns === undefined && (isDesktopMagazine ? linkCount >= 2 : linkCount >= 4)));
  const useBentoThreeCols = isDesktopBento && profile.cardColumns === undefined;
  const useBentoTwoCols = isDesktopBento && profile.cardColumns === 2;

  const linkListMobileCls = isMobileCompact
    ? "mt-4 flex flex-col gap-1.5"
    : isMobileMinimal
      ? "mt-6 flex flex-col gap-0 divide-y rounded-2xl border px-4 py-1"
      : isMobilePills
        ? "mt-6 flex flex-col gap-3.5"
        : isMobileCards || isMobileShowcase
          ? "mt-6 grid grid-cols-2 gap-2.5"
          : "mt-6 flex flex-col gap-3";

  const linkListDesktopCls = !allowDesktop
    ? ""
    : isDesktopBento
      ? useBentoThreeCols
        ? d("mt-6 grid grid-cols-3 gap-4", "lg:mt-6 lg:grid lg:grid-cols-3 lg:gap-4")
        : useBentoTwoCols
          ? d("mt-6 grid grid-cols-2 gap-4", "lg:mt-6 lg:grid lg:grid-cols-2 lg:gap-4")
          : d("mt-6 flex flex-col gap-3", "lg:mt-6 lg:flex lg:flex-col lg:gap-3")
      : useDesktopTwoCols
        ? d("grid grid-cols-2 gap-3.5", "lg:grid lg:grid-cols-2 lg:gap-3.5")
        : d("flex flex-col gap-3", "lg:flex lg:flex-col lg:gap-3");

  const linkListDesktopExtrasCls = !allowDesktop
    ? ""
    : isMobileMinimal
      ? d("divide-y-0 rounded-none border-0 p-0", "lg:divide-y-0 lg:rounded-none lg:border-0 lg:p-0")
      : "";

  const linkListSpacingDesktopCls = isDesktopLeftAligned
    ? d("mt-0", "lg:mt-0")
    : isDesktopMagazine
      ? d("mt-9", "lg:mt-9")
      : isDesktopBento
        ? d("mt-6", "lg:mt-6")
        : "";

  const firstLinkIdx = links.findIndex((l) => l.type !== "header" && !embedFor(l.url));
  const linkSpanTwoCls = `${isMobileCards || isMobileShowcase ? "col-span-2" : ""} ${
    useBentoThreeCols
      ? d("col-span-3", "lg:col-span-3")
      : useBentoTwoCols || useDesktopTwoCols
        ? d("col-span-2", "lg:col-span-2")
        : ""
  }`;

  const dRadius = shape === "pill" ? "9999px" : isDesktopBento ? "22px" : radius;
  const dIconRadius =
    shape === "pill" ? "9999px" : shape === "rounded" ? "12px" : "6px";

  const contrastAccentText = isLightHex(accent) ? "#111111" : "#ffffff";

  const linkList = (
    <div
      className={`${linkListMobileCls} ${linkListDesktopCls} ${linkListDesktopExtrasCls} ${linkListSpacingDesktopCls}`}
      style={
        isMobileMinimal && !isPreviewDesktop
          ? {
              background: theme.card || surfaceCardBg,
              borderColor: subtleDividerColor,
            }
          : undefined
      }
    >
      {links.length === 0 && (
        <p
          className={`py-6 text-center text-sm ${linkSpanTwoCls}`}
          style={{ color: mutedColor, border: btnBorder, borderRadius: radius }}
        >
          No links yet. Add some from your dashboard.
        </p>
      )}
      {links.map((link, i) => {
        if (link.type === "header") {
          return (
            <Wrapper
              key={link.id}
              {...itemProps(i)}
              className={`flex items-center gap-3 pb-1 pt-3 ${linkSpanTwoCls}`}
            >
              <span className="h-px flex-1 opacity-30" style={{ background: textColor }} />
              <h2
                className="text-[11px] font-bold uppercase tracking-[0.18em]"
                style={{ color: mutedColor }}
              >
                {link.title}
              </h2>
              <span className="h-px flex-1 opacity-30" style={{ background: textColor }} />
            </Wrapper>
          );
        }

        const currentLinkNum = String(
          links.slice(0, i + 1).filter((l) => l.type !== "header").length
        ).padStart(2, "0");
        const animClass =
          link.animation && link.animation !== "none" ? `anim-${link.animation}` : "";
        const embedUrl = embedFor(link.url);

        if (embedUrl) {
          return (
            <Wrapper key={link.id} {...itemProps(i)} className={linkSpanTwoCls}>
              <div
                className={`overflow-hidden ${animClass}`}
                style={{
                  borderRadius: shape === "pill" ? "20px" : radius,
                  border: btnBorder,
                  background: btnBg,
                  boxShadow: btnShadow,
                }}
              >
                <iframe
                  src={embedUrl}
                  title={link.title || "Embedded media"}
                  className={`h-[180px] w-full ${d("h-[220px]", "lg:h-[220px]")}`}
                  frameBorder="0"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  loading="lazy"
                />
              </div>
            </Wrapper>
          );
        }

        const isSpotlight = isMobileShowcase && i === firstLinkIdx;
        const isBentoLead = isDesktopBento && useBentoThreeCols && linkCount >= 3 && i === firstLinkIdx;

        // Per-item grid span classes
        const itemSpanCls = isSpotlight
          ? `col-span-2 ${isBentoLead ? "" : d("col-span-1", "lg:col-span-1")}`
          : isBentoLead
            ? d("col-span-2", "lg:col-span-2")
            : "";

        // Mobile per-link CSS custom properties
        const mBg = isMobileMinimal
          ? "transparent"
          : isSpotlight
            ? accent
            : isMobilePills && buttonStyleMode === "default"
              ? theme.buttonBg
              : btnBg;
        const mText = isMobileMinimal ? textColor : isSpotlight ? contrastAccentText : btnText;
        const mBorder = isMobileMinimal
          ? "none"
          : isSpotlight
            ? `2px solid ${accent}`
            : btnBorder;
        const mShadow = isMobileMinimal
          ? "none"
          : isSpotlight
            ? `0 16px 32px -12px ${accent}`
            : btnShadow || "none";
        const mRadius = isMobileMinimal
          ? "0px"
          : isMobilePills
            ? "9999px"
            : isMobileCards || isMobileShowcase
              ? "20px"
              : radius;
        const mIconBg = isMobileMinimal
          ? "transparent"
          : isSpotlight
            ? isLightHex(accent)
              ? "rgba(0,0,0,0.12)"
              : "rgba(255,255,255,0.22)"
            : iconBg;
        const mIconRadius = isMobilePills
          ? "9999px"
          : isMobileCards || isMobileShowcase
            ? "14px"
            : shape === "pill"
              ? "9999px"
              : shape === "rounded"
                ? "12px"
                : "4px";

        // Card flex direction / spacing (mobile base + desktop overrides)
        const mobileCardCls = isMobileCards
          ? "min-h-[112px] flex-col items-center justify-center gap-2 px-3 py-4 text-center"
          : isMobileShowcase
            ? isSpotlight
              ? "min-h-[108px] flex-col items-start justify-between gap-3 p-4 text-left"
              : "min-h-[96px] flex-col items-start justify-between gap-2 p-3.5 text-left"
            : isMobileCompact
              ? "min-h-[42px] items-center gap-2.5 py-1.5 pl-1.5 pr-3"
              : isMobileMinimal
                ? "min-h-[52px] items-center gap-3 px-0.5 py-3"
                : isMobilePills
                  ? "min-h-[56px] items-center gap-3 py-1.5 pl-2 pr-2"
                  : "min-h-[60px] items-center gap-3 py-2 pl-2 pr-4";

        const desktopCardCls = !allowDesktop
          ? ""
          : isDesktopBento
            ? d(
                "min-h-[126px] flex-col items-start justify-between gap-4 p-5 text-left",
                "lg:min-h-[126px] lg:flex-col lg:items-start lg:justify-between lg:gap-4 lg:p-5 lg:text-left"
              )
            : d(
                "min-h-[66px] flex-row items-center justify-start gap-3 py-2.5 pl-2.5 pr-5 text-left",
                "lg:min-h-[66px] lg:flex-row lg:items-center lg:justify-start lg:gap-3 lg:py-2.5 lg:pl-2.5 lg:pr-5 lg:text-left"
              );

        return (
          <Wrapper key={link.id} {...itemProps(i)} className={itemSpanCls}>
            <a
              href={withProtocol(link.url)}
              target={target}
              rel="noopener noreferrer"
              onClick={() => handleLinkClick(link.id)}
              className={`profile-link pv-link group relative flex w-full ${mobileCardCls} ${desktopCardCls} ${animClass}`}
              style={
                {
                  "--m-bg": mBg,
                  "--m-text": mText,
                  "--m-border": mBorder,
                  "--m-shadow": mShadow,
                  "--m-radius": mRadius,
                  "--m-blur": isMobileMinimal || isSpotlight ? "none" : blur || "none",
                  "--m-icon-bg": mIconBg,
                  "--m-icon-radius": mIconRadius,
                  "--d-bg": btnBg,
                  "--d-text": btnText,
                  "--d-border": btnBorder,
                  "--d-shadow": btnShadow || "none",
                  "--d-radius": dRadius,
                  "--d-blur": blur || "none",
                  "--d-icon-bg": iconBg,
                  "--d-icon-radius": dIconRadius,
                  borderBottomColor: isMobileMinimal ? subtleDividerColor : undefined,
                } as React.CSSProperties
              }
            >
              {/* Spotlight Hero top row (Mobile only) */}
              {isSpotlight && (
                <div className={`${mobileOnlyVis} flex w-full items-center justify-between gap-2`}>
                  <span
                    className="pv-icon flex h-10 w-10 items-center justify-center"
                  >
                    <Icon name={link.icon} className="h-5 w-5" />
                  </span>
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider"
                    style={{
                      background: isLightHex(accent) ? "rgba(0,0,0,0.12)" : "rgba(255,255,255,0.22)",
                    }}
                  >
                    <Sparkles className="h-3 w-3" />
                    Featured
                  </span>
                </div>
              )}

              {/* Desktop Bento top bar: Icon + Arrow */}
              {isDesktopBento && (
                <div className={`${desktopOnlyVis} w-full items-center justify-between`}>
                  <span className="pv-icon flex h-11 w-11 shrink-0 items-center justify-center">
                    <Icon name={link.icon} className="h-5 w-5" />
                  </span>
                  <ArrowUpRight className="h-4 w-4 opacity-50 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
                </div>
              )}

              {/* Mobile Minimal Index Badge */}
              {isMobileMinimal && (
                <span
                  className={`${mobileOnlyVis} w-5 shrink-0 font-mono text-[11px] font-semibold opacity-55`}
                >
                  {currentLinkNum}
                </span>
              )}

              {/* Standard Icon (hidden when Spotlight mobile or Desktop Bento already showed top-row icon) */}
              {(!isSpotlight || isPreviewDesktop) && (
                <span
                  className={`pv-icon flex shrink-0 items-center justify-center ${
                    isSpotlight ? desktopOnlyVis : isDesktopBento ? mobileOnlyVis : ""
                  } ${
                    isMobileCompact
                      ? `h-8 w-8 ${d("h-11 w-11", "lg:h-11 lg:w-11")}`
                      : isMobileMinimal
                        ? `h-7 w-7 ${d("h-11 w-11", "lg:h-11 lg:w-11")}`
                        : isMobileShowcase && !isSpotlight
                          ? `h-9 w-9 ${d("h-11 w-11", "lg:h-11 lg:w-11")}`
                          : "h-11 w-11"
                  }`}
                >
                  <Icon
                    name={link.icon}
                    className={
                      isMobileCompact || isMobileMinimal
                        ? `h-4 w-4 ${d("h-5 w-5", "lg:h-5 lg:w-5")}`
                        : "h-5 w-5"
                    }
                  />
                </span>
              )}

              {/* Title + optional domain */}
              <span
                className={`flex min-w-0 flex-1 flex-col ${
                  isMobileCards
                    ? `w-full text-center ${d("text-left", "lg:text-left")}`
                    : isMobilePills
                      ? `text-center ${d("text-left", "lg:text-left")}`
                      : isMobileShowcase && !isSpotlight
                        ? `w-full text-left`
                        : "w-full text-left"
                }`}
              >
                <span
                  className={`truncate font-semibold leading-snug ${
                    isMobileCompact
                      ? `text-[13.5px] ${d("text-[15px]", "lg:text-[15px]")}`
                      : isSpotlight
                        ? `text-[16px] ${d("text-[15px]", "lg:text-[15px]")}`
                        : isMobileShowcase
                          ? `text-[13.5px] ${d("text-[15px]", "lg:text-[15px]")}`
                          : "text-[15px]"
                  }`}
                >
                  {link.title}
                </span>
                {link.url && (
                  <span
                    className={`truncate text-[11.5px] leading-snug opacity-65 ${
                      isMobileCompact || isMobileCards || isMobilePills || (isMobileShowcase && !isSpotlight)
                        ? `${desktopBlockVis}`
                        : ""
                    }`}
                  >
                    {link.url.replace(/^https?:\/\/(www\.)?/, "")}
                  </span>
                )}
              </span>

              {/* Trailing Arrow */}
              {isMobilePills ? (
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${d(
                    "h-auto w-auto bg-transparent",
                    "lg:h-auto lg:w-auto lg:bg-transparent"
                  )}`}
                  style={!isPreviewDesktop ? { background: iconBg } : undefined}
                >
                  <ArrowUpRight className="h-4 w-4 opacity-70 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              ) : isSpotlight ? (
                <span
                  className={`${mobileOnlyVis} inline-flex items-center gap-1 text-[11px] font-semibold opacity-90`}
                >
                  Open link <ArrowUpRight className="h-3.5 w-3.5" />
                </span>
              ) : (
                <ArrowUpRight
                  className={`h-4 w-4 shrink-0 opacity-50 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100 ${
                    isDesktopBento ? mobileOnlyVis : ""
                  } ${
                    isMobileCards || (isMobileShowcase && !isSpotlight) ? desktopBlockVis : ""
                  }`}
                />
              )}
            </a>
          </Wrapper>
        );
      })}
    </div>
  );

  const renderFooter = (extraClass = "") => (
    <div
      className={`mt-10 flex flex-col items-center gap-3 text-center ${
        isDesktopLeftAligned ? d("mt-8 items-start text-left", "lg:mt-8 lg:items-start lg:text-left") : ""
      } ${extraClass}`}
    >
      {settings.showPrivacyBadge && (
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium"
          style={{ background: btnBg, color: btnText, border: btnBorder }}
        >
          <ShieldCheck className="h-3 w-3 opacity-80" />
          <span className="opacity-85">Privacy-first page</span>
        </span>
      )}
      <Link
        href="/"
        target={target}
        className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-opacity hover:opacity-100"
        style={{ opacity: 0.75 }}
      >
        Made with LinkinBio
      </Link>
    </div>
  );

  const bgStyle: React.CSSProperties = isUrlBg
    ? {
        backgroundColor: "#09090b",
        backgroundImage: bgValue,
        backgroundPosition: profile.bgPosition || "center",
        backgroundSize: "cover",
        backgroundRepeat: "no-repeat",
      }
    : {
        background: bgValue,
      };
  const layerPos = preview ? "absolute" : "fixed";

  const sidebarGlassBg =
    theme.card || (isLightTheme ? "rgba(255,255,255,0.68)" : "rgba(15,23,42,0.52)");

  const rootDeviceClass = isPreviewDesktop
    ? "pv-force-desktop"
    : isPreviewMobile
      ? "pv-force-mobile"
      : "";

  const wideContainerCls = isDesktopCentered
    ? ""
    : d("max-w-5xl xl:max-w-6xl px-10", "lg:max-w-5xl xl:max-w-6xl lg:px-10");

  return (
    <div
      className={`pv-root ${rootDeviceClass} relative isolate flex w-full flex-col items-center ${
        preview ? "min-h-full flex-1" : "min-h-screen flex-1"
      }`}
      style={{ color: textColor, fontFamily: bodyFont }}
    >
      <link rel="stylesheet" href={PROFILE_FONTS_URL} />

      <div className={`${layerPos} pointer-events-none inset-0 -z-10`} style={bgStyle} />
      {!hasCustomBg && theme.pattern && (
        <div
          className={`${layerPos} pointer-events-none inset-0 -z-10`}
          style={{ backgroundImage: theme.pattern, backgroundSize: "18px 18px" }}
        />
      )}
      {(profile.bgOpacity || profile.bgBlur) && hasCustomBg ? (
        <div
          className={`${layerPos} pointer-events-none inset-0 -z-10`}
          style={{
            backgroundColor: profile.bgOpacity ? `rgba(0,0,0,${profile.bgOpacity / 100})` : "transparent",
            backdropFilter: profile.bgBlur ? `blur(${profile.bgBlur}px)` : undefined,
            WebkitBackdropFilter: profile.bgBlur ? `blur(${profile.bgBlur}px)` : undefined,
          }}
        />
      ) : null}
      <div className={`${layerPos} pointer-events-none inset-0 -z-10`}>
        <BackgroundEffects themeId={data.themeId} style={profile.backgroundStyle} accentColor={accent} />
      </div>

      {/* Top Cover Banner (theme cover OR Hero Sheet mobile mode) */}
      {layout === "cover" ? (
        <div
          className={`relative h-36 w-full shrink-0 overflow-hidden ${
            isDesktopSidebar
              ? mobileOnlyVis
              : !isDesktopCentered
                ? d("h-52", "lg:h-52")
                : ""
          }`}
          style={{ background: theme.cover }}
        >
          <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_80%_0%,rgba(255,255,255,0.35),transparent_60%)]" />
        </div>
      ) : isMobileBanner ? (
        <div
          className={`${mobileOnlyVis} relative h-28 w-full shrink-0 overflow-hidden`}
          style={{ background: theme.cover || `linear-gradient(135deg, ${accent}, ${mutedColor})` }}
        >
          <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_80%_0%,rgba(255,255,255,0.3),transparent_60%)]" />
        </div>
      ) : null}

      {isDesktopSidebar ? (
        <div
          className={`relative flex w-full flex-1 flex-col items-center ${d(
            "flex-row items-stretch",
            "lg:flex-row lg:items-stretch"
          )}`}
        >
          <div
            className={`w-full max-w-[460px] px-5 pb-10 ${
              isMobileBanner
                ? `-mt-6 rounded-t-[28px] pt-7 ${d("mt-0 rounded-none", "lg:mt-0 lg:rounded-none")}`
                : layout === "cover"
                  ? "pt-0"
                  : "pt-12"
            } ${d(
              "flex w-[360px] xl:w-[390px] max-w-none shrink-0 flex-col justify-between border-r p-9 min-h-full",
              "lg:flex lg:w-[370px] xl:w-[400px] lg:max-w-none lg:shrink-0 lg:flex-col lg:justify-between lg:border-r lg:p-10"
            )} ${!preview ? "lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto" : ""}`}
            style={{
              background: sidebarGlassBg,
              borderColor: isLightTheme ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.10)",
              backdropFilter: "blur(22px)",
              WebkitBackdropFilter: "blur(22px)",
            }}
          >
            {header}
            {renderFooter(desktopOnlyVis)}
            <div className={mobileOnlyVis}>
              {linkList}
              {renderFooter()}
            </div>
          </div>
          <div className={`${desktopBlockVis} w-full flex-1 ${d("p-12", "lg:p-12 xl:p-16")}`}>
            <div className="mx-auto max-w-4xl">{linkList}</div>
          </div>
        </div>
      ) : (
        <div
          className={
            layout === "card"
              ? `relative my-auto w-full max-w-[460px] px-4 py-8 sm:py-12 ${wideContainerCls}`
              : layout === "cover"
                ? `relative w-full max-w-[460px] px-5 pb-10 ${wideContainerCls} ${
                    !isDesktopCentered ? d("pb-14", "lg:pb-14") : ""
                  }`
                : `relative my-auto w-full max-w-[460px] ${
                    isMobileBanner
                      ? `-mt-6 rounded-t-[28px] px-5 pb-10 pt-6 ${d("mt-0 rounded-none", "lg:mt-0 lg:rounded-none")}`
                      : "px-5 pb-10 pt-10"
                  } ${wideContainerCls} ${!isDesktopCentered ? d("py-12", "lg:py-14") : ""}`
          }
        >
          {isMobileBanner && layout !== "cover" && (
            <div
              className={`${mobileOnlyVis} pointer-events-none absolute inset-0 -z-10 rounded-t-[28px]`}
              style={{
                background: theme.card || (isLightTheme ? "rgba(255,255,255,0.92)" : "rgba(15,23,42,0.88)"),
                backdropFilter: "blur(18px)",
                WebkitBackdropFilter: "blur(18px)",
              }}
            />
          )}

          {layout === "card" ? (
            <div
              className={`px-5 pb-6 pt-8 sm:px-7 ${
                isDesktopSplit
                  ? d(
                      "grid grid-cols-[330px_1fr] items-start gap-10 p-10",
                      "lg:grid lg:grid-cols-[330px_1fr] xl:grid-cols-[360px_1fr] lg:items-start lg:gap-10 lg:p-10"
                    )
                  : isDesktopBento || isDesktopMagazine
                    ? d("p-10", "lg:p-10")
                    : ""
              }`}
              style={{
                background: theme.card,
                border: theme.cardBorder,
                borderRadius: "28px",
                backdropFilter: "blur(22px)",
                WebkitBackdropFilter: "blur(22px)",
                boxShadow: "0 30px 60px -30px rgba(0,0,0,0.45)",
              }}
            >
              {isDesktopSplit ? (
                <>
                  <div
                    className={`${d("border-r pr-10", "lg:sticky lg:top-8 lg:border-r lg:pr-10")}`}
                    style={{ borderColor: surfaceBorderColor }}
                  >
                    {header}
                    {renderFooter(desktopOnlyVis)}
                  </div>
                  <div>
                    {linkList}
                    {renderFooter(mobileOnlyVis)}
                  </div>
                </>
              ) : (
                <>
                  {header}
                  {linkList}
                  {renderFooter()}
                </>
              )}
            </div>
          ) : isDesktopSplit ? (
            <div
              className={d(
                "grid grid-cols-[330px_1fr] items-start gap-12",
                "lg:grid lg:grid-cols-[330px_1fr] xl:grid-cols-[360px_1fr] lg:items-start lg:gap-12"
              )}
            >
              <div className={!preview ? "lg:sticky lg:top-10" : ""}>
                {header}
                {renderFooter(desktopOnlyVis)}
              </div>
              <div className={layout === "cover" ? d("pt-8", "lg:pt-8") : ""}>
                {linkList}
                {renderFooter(mobileOnlyVis)}
              </div>
            </div>
          ) : (
            <>
              {header}
              {linkList}
              {renderFooter()}
            </>
          )}
        </div>
      )}
    </div>
  );
}
