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
export function ProfileView({ data, preview = false }: ProfileViewProps) {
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
  const desktopMode = preview ? "centered" : profile.desktopLayout || "split";
  const isDesktopSplit = !preview && desktopMode === "split";
  const isDesktopBento = !preview && desktopMode === "bento";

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
      ? isDesktopSplit
        ? "h-24 w-24 lg:h-28 lg:w-28"
        : "h-24 w-24"
      : isDesktopSplit
        ? "h-[88px] w-[88px] lg:h-28 lg:w-28"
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
      className={`${avatarSize} flex shrink-0 items-center justify-center ${avatarRoundedClass} text-2xl font-bold ${isDesktopSplit ? "lg:text-3xl" : ""}`}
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
    <div className={`flex flex-col items-center text-center ${isDesktopSplit ? "lg:items-start lg:text-left" : ""}`}>
      {layout === "cover" ? (
        <div className={isDesktopSplit ? "-mt-12 lg:-mt-16" : "-mt-12"}>{avatar}</div>
      ) : (
        avatar
      )}

      <h1
        className={`mt-4 text-[26px] font-bold leading-tight tracking-tight ${isDesktopSplit ? "lg:text-[32px]" : ""}`}
        style={{ fontFamily: headingFont }}
      >
        {profile.displayName || "Your Name"}
      </h1>
      {profile.username && (
        <p className="mt-0.5 text-sm font-medium" style={{ color: mutedColor }}>
          @{profile.username}
        </p>
      )}
      {profile.bio && (
        <p
          className={`mt-3 max-w-[22rem] whitespace-pre-line text-[14.5px] leading-relaxed opacity-90 ${isDesktopSplit ? "lg:text-[15px]" : ""}`}
        >
          {profile.bio}
        </p>
      )}
      {(profile.location || profile.website) && (
        <div
          className={`mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs font-medium ${isDesktopSplit ? "lg:justify-start" : ""}`}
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
        <div className={`mt-5 flex flex-wrap justify-center gap-2.5 ${isDesktopSplit ? "lg:justify-start" : ""}`}>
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
    !preview &&
    desktopMode !== "centered" &&
    (profile.cardColumns === 2 ||
      (profile.cardColumns === undefined && (isDesktopBento ? linkCount >= 2 : linkCount >= 4)));

  const linkList = (
    <div
      className={`mt-7 flex flex-col gap-3 ${
        isDesktopSplit ? "lg:mt-0" : ""
      } ${useDesktopTwoCols ? "lg:grid lg:grid-cols-2 lg:gap-3.5" : ""}`}
    >
      {links.length === 0 && (
        <p
          className={`py-6 text-center text-sm ${useDesktopTwoCols ? "lg:col-span-2" : ""}`}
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
              className={`flex items-center gap-3 pb-1 pt-4 ${useDesktopTwoCols ? "lg:col-span-2" : ""}`}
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
              className={useDesktopTwoCols ? "lg:col-span-2" : undefined}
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

        return (
          <Wrapper key={link.id} {...itemProps(i)}>
            <a
              href={withProtocol(link.url)}
              target={target}
              rel="noopener noreferrer"
              onClick={() => handleLinkClick(link.id)}
              className={`profile-link group relative flex min-h-[60px] w-full items-center gap-3 py-2 pl-2 pr-4 ${
                isDesktopSplit || isDesktopBento ? "lg:min-h-[68px] lg:py-2.5 lg:pl-2.5 lg:pr-5" : ""
              } ${animClass}`}
              style={{
                background: btnBg,
                color: btnText,
                border: btnBorder,
                borderRadius: radius,
                boxShadow: btnShadow,
                backdropFilter: blur,
                WebkitBackdropFilter: blur,
              }}
            >
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center"
                style={{
                  background: iconBg,
                  borderRadius: shape === "pill" ? "9999px" : shape === "rounded" ? "12px" : "4px",
                }}
              >
                <Icon name={link.icon} className="h-5 w-5" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col text-left">
                <span className="truncate text-[15px] font-semibold leading-snug">
                  {link.title}
                </span>
                {link.url && (
                  <span className="truncate text-[11.5px] leading-snug opacity-60">
                    {link.url.replace(/^https?:\/\/(www\.)?/, "")}
                  </span>
                )}
              </span>
              <ArrowUpRight className="h-4 w-4 shrink-0 opacity-50 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
            </a>
          </Wrapper>
        );
      })}
    </div>
  );

  const renderFooter = (extraClass = "") => (
    <div
      className={`mt-10 flex flex-col items-center gap-3 text-center ${
        isDesktopSplit ? "lg:mt-8 lg:items-start lg:text-left" : ""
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
          className={`relative h-36 w-full shrink-0 overflow-hidden ${!preview && desktopMode !== "centered" ? "lg:h-52" : ""}`}
          style={{ background: theme.cover }}
        >
          <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_80%_0%,rgba(255,255,255,0.35),transparent_60%)]" />
        </div>
      )}

      <div
        className={
          layout === "card"
            ? `relative my-auto w-full max-w-[460px] px-4 py-8 sm:py-12 ${
                isDesktopSplit || isDesktopBento ? "lg:max-w-5xl xl:max-w-6xl lg:px-10" : ""
              }`
            : layout === "cover"
              ? `relative w-full max-w-[460px] px-5 pb-10 ${
                  isDesktopSplit || isDesktopBento ? "lg:max-w-5xl xl:max-w-6xl lg:px-10 lg:pb-14" : ""
                }`
              : `relative my-auto w-full max-w-[460px] px-5 pb-10 pt-12 ${
                  isDesktopSplit || isDesktopBento ? "lg:max-w-5xl xl:max-w-6xl lg:px-10 lg:py-14" : ""
                }`
        }
      >
        {layout === "card" ? (
          <div
            className={`px-5 pb-6 pt-8 sm:px-7 ${
              isDesktopSplit
                ? "lg:grid lg:grid-cols-[330px_1fr] xl:grid-cols-[360px_1fr] lg:items-start lg:gap-10 lg:p-10"
                : isDesktopBento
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
    </div>
  );
}
