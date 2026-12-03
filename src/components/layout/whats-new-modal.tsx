"use client";

import Link from "next/link";
import { ArrowRight, LayoutTemplate, MessageSquarePlus, MonitorSmartphone, Palette, Sparkles, Wand2 } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";

interface WhatsNewItem {
  title: string;
  tag: string;
  desc: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const WHATS_NEW_ITEMS: WhatsNewItem[] = [
  {
    title: "Create Your Own Theme Studio",
    tag: "Custom Theme",
    desc: "Design solid or gradient backgrounds, dot/grid patterns, floating card opacity, cover banners, custom buttons, and 3D/glow shadows from scratch.",
    href: "/dashboard/themes",
    icon: Wand2,
  },
  {
    title: "Separate Mobile & Desktop Designs",
    tag: "Layouts",
    desc: "Pick Classic Stack, Compact List, 2-Column Tiles, or Hero Sheet for mobile — and Split Showcase, Bento Grid, Full Sidebar, or Editorial Hero for desktop.",
    href: "/dashboard/themes",
    icon: MonitorSmartphone,
  },
  {
    title: "24 Built-in Templates + Live Device Switcher",
    tag: "Themes",
    desc: "Added 9 new themes (Cyberpunk, Rose Gold, Cobalt, Matcha, Crimson, Vaporwave, Paper & Ink, Lavender, Emerald Glass) plus a Mobile/Desktop preview toggle.",
    href: "/dashboard/themes",
    icon: Palette,
  },
  {
    title: "Advanced Fonts, Button Styles & Effects",
    tag: "Appearance",
    desc: "Customize 7 Google Fonts, avatar shapes, frosted/solid/outline buttons, accent colors, and Glow Orbs, Dot Grid, or Wave overlays with live update popups.",
    href: "/dashboard/themes",
    icon: LayoutTemplate,
  },
  {
    title: "Cross-Site Community & Feature Reviews",
    tag: "Community",
    desc: "Request themes, vote on ideas, and share feedback with screenshots. Posts made on LinkinBio also appear on codelove.in/community.",
    href: "/community",
    icon: MessageSquarePlus,
  },
];

export function WhatsNewModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="What's New in LinkinBio"
      description="Recent feature-by-feature updates shipped across the editor, themes, and community."
      className="max-w-lg"
    >
      <div className="max-h-[60vh] space-y-3 overflow-y-auto pr-1">
        {WHATS_NEW_ITEMS.map((item) => (
          <Link
            key={item.title}
            href={item.href}
            onClick={onClose}
            className="group flex items-start gap-3.5 rounded-xl border border-border bg-background/70 p-3.5 transition-colors hover:border-primary/40 hover:bg-muted/60"
          >
            <span className="brand-gradient mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-sm">
              <item.icon className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-semibold text-foreground group-hover:text-primary">
                  {item.title}
                </h3>
                <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold text-primary">
                  {item.tag}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {item.desc}
              </p>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
        <Link href="/community" onClick={onClose}>
          <Button variant="outline" size="sm">
            <Sparkles className="h-3.5 w-3.5 text-primary" /> Request a Feature
          </Button>
        </Link>
        <Link href="/dashboard/themes" onClick={onClose}>
          <Button size="sm">
            Try New Themes <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </Link>
      </div>
    </Modal>
  );
}
