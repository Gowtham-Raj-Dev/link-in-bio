"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink, Monitor, Smartphone } from "lucide-react";
import { ProfileView } from "./profile-view";
import { cn } from "@/lib/utils";
import type { AppData } from "@/lib/types";

/** Sticky live preview panel (Mobile + Desktop switcher) used across dashboard editor pages. */
export function PreviewFrame({ data }: { data: AppData }) {
  const [device, setDevice] = useState<"mobile" | "desktop">("mobile");
  const username = data.profile.username;

  return (
    <div className="hidden lg:sticky lg:top-20 lg:self-start lg:flex lg:flex-col lg:items-center">
      <div className="mb-3 flex w-full max-w-[348px] items-center justify-between gap-2">
        <div className="inline-flex rounded-xl border border-border bg-card p-1 shadow-sm">
          <button
            type="button"
            onClick={() => setDevice("mobile")}
            className={cn(
              "flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-all",
              device === "mobile"
                ? "bg-zinc-900 text-white dark:bg-white dark:text-black"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Smartphone className="h-3.5 w-3.5" />
            Mobile
          </button>
          <button
            type="button"
            onClick={() => setDevice("desktop")}
            className={cn(
              "flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-all",
              device === "desktop"
                ? "bg-zinc-900 text-white dark:bg-white dark:text-black"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Monitor className="h-3.5 w-3.5" />
            Desktop
          </button>
        </div>

        {username ? (
          <Link
            href={`/u/${username}`}
            target="_blank"
            className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
          >
            Live <ExternalLink className="h-3 w-3" />
          </Link>
        ) : (
          <span className="text-[11px] font-medium text-muted-foreground">Live preview</span>
        )}
      </div>

      {device === "mobile" ? (
        <div className="relative mx-auto w-[292px] rounded-[2.6rem] border-[7px] border-zinc-800 bg-zinc-950 p-0.5 shadow-2xl shadow-black/60 ring-1 ring-white/15">
          {/* Top speaker / camera pill */}
          <div className="pointer-events-none absolute left-1/2 top-2.5 z-20 h-4 w-20 -translate-x-1/2 rounded-full bg-zinc-950 ring-1 ring-white/10" />
          <div
            id="preview-scroll-container-desktop"
            className="h-[min(570px,calc(100vh-11rem))] overflow-y-auto rounded-[2.1rem] no-scrollbar"
          >
            <ProfileView
              data={data}
              preview
              previewDevice="mobile"
              scrollRootId="preview-scroll-container-desktop"
            />
          </div>
        </div>
      ) : (
        <div className="mx-auto flex w-[348px] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl shadow-black/50 ring-1 ring-white/10">
          <div className="flex h-8 shrink-0 items-center gap-2 border-b border-border bg-muted px-3">
            <span className="flex gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
            </span>
            <span className="ml-1 flex-1 truncate rounded-md bg-background/80 px-2 py-0.5 text-[10px] text-muted-foreground">
              linkinbio.codelove.in/u/{username || "yourname"}
            </span>
          </div>
          <div className="h-[min(480px,calc(100vh-12.5rem))] w-full overflow-y-auto overflow-x-hidden no-scrollbar">
            <div className="relative w-[346px] overflow-hidden" style={{ height: "480px" }}>
              <div
                style={{
                  width: "1024px",
                  height: "1420px",
                  transform: "scale(0.3378)",
                  transformOrigin: "top left",
                }}
                className="overflow-y-auto no-scrollbar"
              >
                <ProfileView data={data} preview previewDevice="desktop" />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
