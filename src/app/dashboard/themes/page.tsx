"use client";

import { useState } from "react";
import { Check, Image as ImageIcon, Palette as PaletteIcon, RotateCcw, SlidersHorizontal, Trash2, Upload } from "lucide-react";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PreviewFrame } from "@/components/profile/preview-frame";
import { useAppData } from "@/hooks/use-app-data";
import { PROFILE_FONT_OPTIONS, PROFILE_FONTS_URL, THEMES, getTheme } from "@/lib/themes";
import { cn } from "@/lib/utils";
import { MiniProfile, SAMPLE_PROFILES } from "@/components/marketing/mini-profile";
import type { ProfileData } from "@/lib/types";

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

const DESKTOP_LAYOUT_OPTIONS: { id: NonNullable<ProfileData["desktopLayout"]>; label: string; desc: string }[] = [
  { id: "split", label: "Split Showcase", desc: "Sticky profile left, full links right" },
  { id: "bento", label: "Bento Grid", desc: "Top hero with wide link grid" },
  { id: "centered", label: "Classic Centered", desc: "Single narrow stack on desktop" },
];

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

export default function ThemesPage() {
  const { data, ready, update } = useAppData();
  const [activeTab, setActiveTab] = useState<"colors" | "images" | "my_images" | "advanced">("colors");
  const [themeFilter, setThemeFilter] = useState<(typeof THEME_FILTERS)[number]>("All");

  if (!ready || !data) return <div className="h-96 rounded-2xl skeleton" />;

  const currentTheme = getTheme(data.themeId);
  const filteredThemes =
    themeFilter === "All" ? THEMES : THEMES.filter((t) => t.tag === themeFilter);

  const patchProfile = (patch: Partial<ProfileData>) => {
    update((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  };

  const resetAdvanced = () => {
    patchProfile({
      fontFamily: "",
      buttonShape: undefined,
      buttonStyle: "default",
      avatarShape: "circle",
      desktopLayout: "split",
      cardColumns: undefined,
      backgroundStyle: "solid",
      accentColor: "",
    });
  };

  const selectTheme = (id: string) => {
    update((prev) => ({
      ...prev,
      themeId: id,
      profile: {
        ...prev.profile,
        customBg: "",
        customColor: "",
        bgOpacity: 0,
        bgBlur: 0,
      },
    }));
  };

  const selectImage = (url: string) => {
    update(p => ({
      ...p,
      profile: {
        ...p.profile,
        customBg: `url('${url}')`,
        backgroundStyle: "solid",
        customColor: "#ffffff" // usually images are dark, defaulting text to white looks best
      }
    }));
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
              customColor: "#ffffff"
            }
          };
        });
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
  };

  return (
    <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1fr_360px]">
      <link rel="stylesheet" href={PROFILE_FONTS_URL} />
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Appearance</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Pick one of {THEMES.length} templates or fine-tune desktop layout, fonts, buttons and effects.
            </p>
          </div>
          
          <div className="grid w-full grid-cols-2 gap-1 rounded-lg bg-muted p-1 sm:flex sm:w-auto">
            <button 
              onClick={() => setActiveTab("colors")}
              className={cn("flex cursor-pointer items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-all sm:text-sm", activeTab === "colors" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:bg-background/50")}
            >
              <PaletteIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> <span className="truncate">Themes</span>
            </button>
            <button 
              onClick={() => setActiveTab("images")}
              className={cn("flex cursor-pointer items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-all sm:text-sm", activeTab === "images" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:bg-background/50")}
            >
              <ImageIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> <span className="truncate">Images</span>
            </button>
            <button 
              onClick={() => setActiveTab("my_images")}
              className={cn("flex cursor-pointer items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-all sm:text-sm", activeTab === "my_images" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:bg-background/50")}
            >
              <Upload className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> <span className="truncate">Uploads</span>
            </button>
            <button 
              onClick={() => setActiveTab("advanced")}
              className={cn("flex cursor-pointer items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-all sm:text-sm", activeTab === "advanced" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:bg-background/50")}
            >
              <SlidersHorizontal className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> <span className="truncate">Advanced</span>
            </button>
          </div>
        </div>

        {activeTab === "colors" && (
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
        )}

        {activeTab === "advanced" ? (
          <div className="space-y-5">
            <div className="rounded-2xl border border-border bg-card p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-semibold tracking-tight">Desktop &amp; Layout</h2>
                  <p className="text-xs text-muted-foreground">
                    Controls how your public page scales on desktop screens. Mobile always stays a clean single stack.
                  </p>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={resetAdvanced}>
                  <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Reset Advanced
                </Button>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {DESKTOP_LAYOUT_OPTIONS.map((opt) => {
                  const selected = (data.profile.desktopLayout || "split") === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => patchProfile({ desktopLayout: opt.id })}
                      className={cn(
                        "cursor-pointer rounded-xl border p-3.5 text-left transition-all",
                        selected
                          ? "border-primary bg-primary/10 shadow-sm"
                          : "border-border hover:border-primary/40"
                      )}
                    >
                      <p className="text-sm font-semibold">{opt.label}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>

              {(data.profile.desktopLayout || "split") !== "centered" && (
                <div>
                  <Label className="mb-2 block">Desktop Link Columns</Label>
                  <div className="flex flex-wrap gap-2">
                    {DESKTOP_COL_OPTIONS.map((opt) => {
                      const selected = data.profile.cardColumns === opt.value;
                      return (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => patchProfile({ cardColumns: opt.value })}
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
                        onClick={() => patchProfile({ fontFamily: font.id })}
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
                        onClick={() => patchProfile({ avatarShape: opt.value })}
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
                        onClick={() => patchProfile({ buttonShape: opt.value })}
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
                        onClick={() => patchProfile({ buttonStyle: opt.value })}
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
                        onClick={() => patchProfile({ backgroundStyle: opt.value })}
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
                      onClick={() => patchProfile({ accentColor: "" })}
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
                  />
                </div>
              </div>
            </div>
          </div>
        ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {activeTab === "colors" ? (
            filteredThemes.map((theme) => {
              const active = data.themeId === theme.id && !data.profile.customBg;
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
                    onClick={() => selectImage(imgUrl)}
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
                    onClick={() => selectImage(img.url)}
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
                  onChange={(e) => update(p => ({...p, profile: {...p.profile, bgOpacity: parseInt(e.target.value)}}))}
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
                  onChange={(e) => update(p => ({...p, profile: {...p.profile, bgBlur: parseInt(e.target.value)}}))}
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
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <PreviewFrame data={data} />
    </div>
  );
}
