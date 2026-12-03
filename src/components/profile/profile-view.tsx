"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Globe, MapPin, ShieldCheck } from "lucide-react";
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
  return luminance > 0.62;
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
  const desktopMode = allowDesktop ? profile.desktopLayout || "split" : "centered";
  const mobileMode = profile.mobileLayout || "stack";
  const isDesktopSplit = allowDesktop && desktopMode === "split";
  const isDesktopBento = allowDesktop && desktopMode === "bento";
  const isDesktopSidebar = allowDesktop && desktopMode === "sidebar";
  const isDesktopMagazine = allowDesktop && desktopMode === "magazine";
  const isDesktopLeftAligned = isDesktopSplit || isDesktopSidebar;
  const isMobileSplitAvatar = mobileMode === "split-avatar" && (!allowDesktop || previewDevice === "mobile");
  const isMobileMinimal = mobileMode === "list-minimal" && (!allowDesktop || previewDevice === "mobile");
  const isMobilePills = mobileMode === "pills" && (!allowDesktop || previewDevice === "mobile");
  const isMobileShowcase = mobileMode === "showcase" && (!allowDesktop || previewDevice === "mobile");
  const showMobileBanner = mobileMode === "banner" && layout !== "cover" && (!preview || previewDevice === "mobile");

  const textColor = (hasCustomBg && profile.customColor) || theme.text;
  const mutedColor = hasCustomBg && profile.customColor ? textColor : theme.muted;
  const accent = profile.accentColor || theme.accent;
  const isLightTheme = theme.tag === "Light" && !hasCustomBg;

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
    btnBg = isLightTheme ? "rgba(255,255,255,0.55)" : "rgba(255,255,255,0.10)";
    btnText = textColor;
    btnBorder = isLightTheme ? "1px solid rgba(255,255,255,0.85)" : "1px solid rgba(255,255,255,0.18)";
    btnShadow = "0 8px 24px -14px rgba(0,0,0,0.28)";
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

  const avatarSize =
    layout === "cover"
      ? isDesktopLeftAligned
        ? "h-24 w-24 lg:h-28 lg:w-28"
        : "h-24 w-24"
      : isDesktopLeftAligned || isDesktopMagazine
        ? "h-[88px] w-[88px] lg:h-28 lg:w-28"
        : mobileMode === "compact"
          ? "h-16 w-16 lg:h-[88px] lg:w-[88px]"
          : "h-[88px] w-[88px]";
  const avatar = profile.avatar ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={profile.avatar}
      alt={profile.displayName || "Profile photo"}
      className={`${avatarSize} shrink-0 ${avatarRoundedClass} object-cover`}
      style={{ boxShadow: avatarRingStyle }}
    />
  ) : (
    <div
      className={`${avatarSize} flex shrink-0 items-center justify-center ${avatarRoundedClass} text-2xl font-bold ${isDesktopLeftAligned || isDesktopMagazine ? "lg:text-3xl" : ""}`}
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

  const header = (
    <div
      className={`flex flex-col ${
        isMobileSplitAvatar ? "items-start text-left" : "items-center text-center"
      } ${isDesktopLeftAligned ? "lg:items-start lg:text-left" : "lg:items-center lg:text-center"} ${
        isDesktopMagazine ? "lg:border-b lg:pb-10" : ""
      }`}
      style={
        isDesktopMagazine
          ? { borderColor: isLightTheme ? "rgba(0,0,0,0.09)" : "rgba(255,255,255,0.12)" }
          : undefined
      }
    >
      {isMobileSplitAvatar ? (
        <div className="flex w-full items-center gap-4 lg:flex-col lg:items-start">
          {layout === "cover" ? (
            <div className={isDesktopLeftAligned ? "-mt-12 lg:-mt-16" : "-mt-12"}>{avatar}</div>
          ) : (
            avatar
          )}
          <div className="min-w-0 flex-1">
            <h1
              className={`text-[22px] font-bold leading-tight tracking-tight ${
                isDesktopLeftAligned ? "lg:mt-4 lg:text-[32px]" : isDesktopMagazine ? "lg:mt-4 lg:text-[42px]" : "lg:mt-4 lg:text-[26px]"
              }`}
              style={{ fontFamily: headingFont }}
            >
              {profile.displayName || "Your Name"}
            </h1>
            {profile.username && (
              <p className="mt-0.5 truncate text-sm font-medium" style={{ color: mutedColor }}>
                @{profile.username}
              </p>
            )}
          </div>
        </div>
      ) : (
        <>
          {layout === "cover" ? (
            <div className={isDesktopLeftAligned ? "-mt-12 lg:-mt-16" : "-mt-12"}>{avatar}</div>
          ) : showMobileBanner ? (
            <div className="-mt-14 lg:mt-0">{avatar}</div>
          ) : (
            avatar
          )}

          <h1
            className={`mt-4 text-[26px] font-bold leading-tight tracking-tight ${
              mobileMode === "compact" ? "text-[22px] lg:text-[26px]" : ""
            } ${isDesktopLeftAligned ? "lg:text-[32px]" : isDesktopMagazine ? "lg:text-[42px]" : ""}`}
            style={{ fontFamily: headingFont }}
          >
            {profile.displayName || "Your Name"}
          </h1>
          {profile.username && (
            <p className="mt-0.5 text-sm font-medium" style={{ color: mutedColor }}>
              @{profile.username}
            </p>
          )}
        </>
      )}
      {profile.bio && (
        <p
          className={`mt-3 max-w-[22rem] whitespace-pre-line text-[14.5px] leading-relaxed opacity-90 ${
            isDesktopLeftAligned ? "lg:text-[15px]" : isDesktopMagazine ? "lg:max-w-xl lg:text-base" : ""
          }`}
        >
          {profile.bio}
        </p>
      )}
      {(profile.location || profile.website) && (
        <div
          className={`mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium ${
            isMobileSplitAvatar ? "justify-start" : "justify-center"
          } ${isDesktopLeftAligned ? "lg:justify-start" : "lg:justify-center"}`}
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
      )}

      {settings.showSocialIcons && activeSocials.length > 0 && (
        <div
          className={`mt-5 flex flex-wrap gap-2.5 ${
            isMobileSplitAvatar ? "justify-start" : "justify-center"
          } ${isDesktopLeftAligned ? "lg:justify-start" : "lg:justify-center"}`}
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
      )}
    </div>
  );

  const linkCount = links.filter((l) => l.type !== "header").length;
  const useDesktopTwoCols =
    allowDesktop &&
    desktopMode !== "centered" &&
    (profile.cardColumns === 2 ||
      (profile.cardColumns === undefined &&
        (isDesktopBento || isDesktopMagazine ? linkCount >= 2 : linkCount >= 4)));
  const isMobileCards = mobileMode === "cards" && (!allowDesktop || previewDevice !== "desktop");

  const firstLinkIdx = links.findIndex((l) => l.type !== "header" && !embedFor(l.url));
  const linkList = (
    <div
      className={`${
        mobileMode === "compact"
          ? "mt-5 flex flex-col gap-2"
          : isMobileMinimal
            ? "mt-6 flex flex-col gap-0 divide-y divide-current/15 lg:divide-y-0 lg:gap-3"
            : isMobilePills
              ? "mt-7 flex flex-col gap-3.5"
              : "mt-7 flex flex-col gap-3"
      } ${
        mobileMode === "cards" ? "grid grid-cols-2 gap-2.5 lg:flex lg:flex-col" : ""
      } ${isDesktopLeftAligned ? "lg:mt-0" : isDesktopMagazine ? "lg:mt-10" : ""} ${
        useDesktopTwoCols ? "lg:grid lg:grid-cols-2 lg:gap-3.5" : ""
      }`}
    >
      {links.length === 0 && (
        <p
          className={`py-6 text-center text-sm ${mobileMode === "cards" ? "col-span-2" : ""} ${
            useDesktopTwoCols ? "lg:col-span-2" : ""
          }`}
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
              className={`flex items-center gap-3 pb-1 pt-4 ${mobileMode === "cards" ? "col-span-2" : ""} ${
                useDesktopTwoCols ? "lg:col-span-2" : ""
              }`}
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

        const animClass =
          link.animation && link.animation !== "none" ? `anim-${link.animation}` : "";
        const embedUrl = embedFor(link.url);

        if (embedUrl) {
          return (
            <Wrapper
              key={link.id}
              {...itemProps(i)}
              className={`${mobileMode === "cards" ? "col-span-2" : ""} ${
                useDesktopTwoCols ? "lg:col-span-2" : ""
              }`}
            >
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
                  className="h-[180px] w-full lg:h-[220px]"
                  frameBorder="0"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  loading="lazy"
                />
              </div>
            </Wrapper>
          );
        }

        const isSpotlight = isMobileShowcase && i === firstLinkIdx;
        const cardLayoutCls =
          mobileMode === "cards"
            ? isDesktopLeftAligned || isDesktopBento || isDesktopMagazine
              ? "min-h-[108px] flex-col items-center justify-center gap-2 px-3 py-4 text-center lg:min-h-[68px] lg:flex-row lg:items-center lg:justify-start lg:gap-3 lg:py-2.5 lg:pl-2.5 lg:pr-5 lg:text-left"
              : "min-h-[108px] flex-col items-center justify-center gap-2 px-3 py-4 text-center"
            : mobileMode === "compact"
              ? "min-h-[48px] items-center gap-2.5 py-1.5 pl-1.5 pr-3.5 lg:min-h-[64px] lg:gap-3 lg:py-2.5 lg:pl-2.5 lg:pr-5"
              : isMobileMinimal
                ? "min-h-[54px] items-center gap-3 px-1 py-3 lg:min-h-[68px] lg:py-2.5 lg:pl-2.5 lg:pr-5"
                : isSpotlight
                  ? "min-h-[92px] flex-col items-start justify-center gap-2 p-4 lg:min-h-[68px] lg:flex-row lg:items-center lg:gap-3 lg:py-2.5 lg:pl-2.5 lg:pr-5"
                  : `min-h-[60px] items-center gap-3 py-2 pl-2 pr-4 ${
                      allowDesktop && desktopMode !== "centered" ? "lg:min-h-[68px] lg:py-2.5 lg:pl-2.5 lg:pr-5" : ""
                    }`;

        return (
          <Wrapper key={link.id} {...itemProps(i)}>
            <a
              href={withProtocol(link.url)}
              target={target}
              rel="noopener noreferrer"
              onClick={() => handleLinkClick(link.id)}
              className={`profile-link group relative flex w-full ${cardLayoutCls} ${animClass}`}
              style={{
                background: isMobileMinimal ? "transparent" : btnBg,
                color: isMobileMinimal ? textColor : btnText,
                border: isMobileMinimal ? "none" : isSpotlight ? `2px solid ${accent}` : btnBorder,
                borderRadius: isMobileMinimal
                  ? "0px"
                  : isMobilePills
                    ? "9999px"
                    : isMobileCards && shape === "pill"
                      ? "20px"
                      : radius,
                boxShadow: isMobileMinimal
                  ? undefined
                  : isSpotlight
                    ? `0 14px 30px -12px ${accent}`
                    : btnShadow,
                backdropFilter: isMobileMinimal ? undefined : blur,
                WebkitBackdropFilter: isMobileMinimal ? undefined : blur,
              }}
            >
              {isSpotlight && (
                <span
                  className="mb-0.5 inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider lg:hidden"
                  style={{ background: accent, color: isLightHex(accent) ? "#111111" : "#ffffff" }}
                >
                  Featured
                </span>
              )}
              <span
                className={`flex shrink-0 items-center justify-center ${
                  mobileMode === "compact" ? "h-8 w-8 lg:h-11 lg:w-11" : "h-11 w-11"
                }`}
                style={{
                  background: isMobileMinimal ? "transparent" : iconBg,
                  borderRadius: isMobilePills
                    ? "9999px"
                    : shape === "pill"
                      ? "9999px"
                      : shape === "rounded"
                        ? "12px"
                        : "4px",
                }}
              >
                <Icon name={link.icon} className={mobileMode === "compact" ? "h-4 w-4 lg:h-5 lg:w-5" : "h-5 w-5"} />
              </span>
              <span
                className={`flex min-w-0 flex-1 flex-col ${
                  mobileMode === "cards"
                    ? allowDesktop && desktopMode !== "centered"
                      ? "w-full text-center lg:text-left"
                      : "w-full text-center"
                    : "text-left"
                }`}
              >
                <span
                  className={`truncate font-semibold leading-snug ${
                    mobileMode === "compact" ? "text-[13.5px] lg:text-[15px]" : "text-[15px]"
                  }`}
                >
                  {link.title}
                </span>
                {link.url && (
                  <span
                    className={`truncate text-[11.5px] leading-snug opacity-60 ${
                      mobileMode === "cards"
                        ? allowDesktop && desktopMode !== "centered"
                          ? "hidden lg:block"
                          : "hidden"
                        : ""
                    }`}
                  >
                    {link.url.replace(/^https?:\/\/(www\.)?/, "")}
                  </span>
                )}
              </span>
              <ArrowUpRight
                className={`h-4 w-4 shrink-0 opacity-50 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100 ${
                  mobileMode === "cards"
                    ? allowDesktop && desktopMode !== "centered"
                      ? "hidden lg:block"
                      : "hidden"
                    : ""
                }`}
              />
            </a>
          </Wrapper>
        );
      })}
    </div>
  );

  const renderFooter = (extraClass = "") => (
    <div
      className={`mt-10 flex flex-col items-center gap-3 text-center ${
        isDesktopLeftAligned ? "lg:mt-8 lg:items-start lg:text-left" : ""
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
  // The live page pins the background to the screen (a fixed layer, which
  // also works on iOS); the editor preview keeps it inside the phone frame.
  const layerPos = preview ? "absolute" : "fixed";

  return (
    <div
      className={`relative isolate flex w-full flex-col items-center ${preview ? "min-h-full" : "min-h-screen flex-1"}`}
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

      {layout === "cover" && (
        <div
          className={`relative h-36 w-full shrink-0 overflow-hidden ${
            allowDesktop && desktopMode !== "centered" && !isDesktopSidebar ? "lg:h-52" : ""
          } ${isDesktopSidebar ? "lg:hidden" : ""}`}
          style={{ background: theme.cover }}
        >
          <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_80%_0%,rgba(255,255,255,0.35),transparent_60%)]" />
        </div>
      )}

      {showMobileBanner && (
        <div
          className="relative h-28 w-full shrink-0 overflow-hidden lg:hidden"
          style={{ background: theme.cover || `linear-gradient(135deg, ${accent}, ${mutedColor})` }}
        >
          <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_80%_0%,rgba(255,255,255,0.3),transparent_60%)]" />
        </div>
      )}

      {isDesktopSidebar ? (
        <div className="relative flex w-full flex-1 flex-col items-center lg:flex-row lg:items-stretch">
          <div
            className={`w-full max-w-[460px] px-5 pb-10 ${
              showMobileBanner
                ? "-mt-5 rounded-t-[28px] pt-7 lg:mt-0 lg:rounded-none"
                : layout === "cover"
                  ? "pt-0"
                  : "pt-12"
            } lg:flex lg:w-[370px] xl:w-[400px] lg:max-w-none lg:shrink-0 lg:flex-col lg:justify-between lg:border-r lg:p-10 ${
              preview ? "lg:min-h-full" : "lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto"
            }`}
            style={{
              background:
                theme.card ||
                (isLightTheme ? "rgba(255,255,255,0.68)" : "rgba(15,23,42,0.48)"),
              borderColor: isLightTheme ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.10)",
              backdropFilter: "blur(22px)",
              WebkitBackdropFilter: "blur(22px)",
            }}
          >
            {header}
            {renderFooter("hidden lg:flex")}
            <div className="lg:hidden">
              {linkList}
              {renderFooter()}
            </div>
          </div>
          <div className="hidden w-full flex-1 lg:block lg:p-12 xl:p-16">
            <div className="mx-auto max-w-4xl">{linkList}</div>
          </div>
        </div>
      ) : (
        <div
          className={
            layout === "card"
              ? `relative my-auto w-full max-w-[460px] px-4 py-8 sm:py-12 ${
                  allowDesktop && desktopMode !== "centered" ? "lg:max-w-5xl xl:max-w-6xl lg:px-10" : ""
                }`
              : layout === "cover"
                ? `relative w-full max-w-[460px] px-5 pb-10 ${
                    allowDesktop && desktopMode !== "centered" ? "lg:max-w-5xl xl:max-w-6xl lg:px-10 lg:pb-14" : ""
                  }`
                : `relative my-auto w-full max-w-[460px] ${
                    showMobileBanner ? "-mt-5 rounded-t-[28px] px-5 pb-10 pt-7 lg:mt-0 lg:rounded-none" : "px-5 pb-10 pt-12"
                  } ${
                    allowDesktop && desktopMode !== "centered" ? "lg:max-w-5xl xl:max-w-6xl lg:px-10 lg:py-14" : ""
                  }`
          }
        >
          {showMobileBanner && (
            <div
              className="pointer-events-none absolute inset-0 -z-10 rounded-t-[28px] lg:hidden"
              style={{
                background: theme.card || (isLightTheme ? "rgba(255,255,255,0.9)" : "rgba(15,23,42,0.85)"),
                backdropFilter: "blur(18px)",
                WebkitBackdropFilter: "blur(18px)",
              }}
            />
          )}
          {layout === "card" ? (
            <div
              className={`px-5 pb-6 pt-8 sm:px-7 ${
                isDesktopSplit
                  ? "lg:grid lg:grid-cols-[330px_1fr] xl:grid-cols-[360px_1fr] lg:items-start lg:gap-10 lg:p-10"
                  : isDesktopBento || isDesktopMagazine
                    ? "lg:p-10"
                    : ""
              }`}
              style={{
                background: theme.card,
                border: theme.cardBorder,
                borderRadius: "28px",
                backdropFilter: "blur(22px)",
                WebkitBackdropFilter: "blur(22px)",
                boxShadow: "0 30px 60px -30px rgba(0,0,0,0.5)",
              }}
            >
              {isDesktopSplit ? (
                <>
                  <div
                    className="lg:sticky lg:top-8 lg:border-r lg:pr-10"
                    style={{
                      borderColor: isLightTheme ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.10)",
                    }}
                  >
                    {header}
                    {renderFooter("hidden lg:flex")}
                  </div>
                  <div>
                    {linkList}
                    {renderFooter("lg:hidden")}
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
            <div className="lg:grid lg:grid-cols-[330px_1fr] xl:grid-cols-[360px_1fr] lg:items-start lg:gap-12">
              <div className="lg:sticky lg:top-10">
                {header}
                {renderFooter("hidden lg:flex")}
              </div>
              <div className={layout === "cover" ? "lg:pt-8" : ""}>
                {linkList}
                {renderFooter("lg:hidden")}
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
