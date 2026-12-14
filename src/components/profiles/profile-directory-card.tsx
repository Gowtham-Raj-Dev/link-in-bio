"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Eye, Link2, MapPin, MousePointerClick } from "lucide-react";
import type { PublicProfileEntry } from "@/lib/public-profiles";

export function ProfileDirectoryCard({
  profile,
  showClicks = false,
}: {
  profile: PublicProfileEntry;
  showClicks?: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const initial = (profile.displayName || profile.username || "C").charAt(0).toUpperCase();

  return (
    <Link
      href={`/u/${encodeURIComponent(profile.username)}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-200 hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg"
    >
      {/* Theme Strip Cover */}
      <div
        className="relative h-20 w-full shrink-0 overflow-hidden"
        style={{ background: profile.coverBackground }}
      >
        <div className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
          <Eye className="h-3 w-3" />
          <span className="tabular-nums">
            {profile.views.toLocaleString()} {profile.views === 1 ? "view" : "views"}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="relative flex flex-1 flex-col px-5 pb-5 pt-9">
        {/* Avatar */}
        <div
          className="absolute -top-8 left-5 flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border-4 border-card bg-muted text-lg font-bold shadow-md"
          style={{ color: profile.accentColor }}
        >
          {profile.avatar && !imgFailed ? (
            <img
              src={profile.avatar}
              alt={profile.displayName}
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <span>{initial}</span>
          )}
        </div>

        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-base font-bold text-foreground transition-colors group-hover:text-primary">
              {profile.displayName}
            </h3>
            <p className="truncate text-xs font-medium text-muted-foreground">
              @{profile.username}
            </p>
          </div>
          <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>

        <p className="mt-3 line-clamp-2 flex-1 text-xs leading-relaxed text-muted-foreground">
          {profile.bio || "Explore links, social channels, and updates on this LinkinBio page."}
        </p>

        {/* Stats Footer */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border/70 pt-3 text-[11px] font-medium text-muted-foreground">
          <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5">
            <Link2 className="h-3 w-3" />
            {profile.linksCount} {profile.linksCount === 1 ? "link" : "links"}
          </span>
          {showClicks && (
            <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5">
              <MousePointerClick className="h-3 w-3" />
              {profile.clicks.toLocaleString()} clicks
            </span>
          )}
          {profile.location && (
            <span className="ml-auto inline-flex max-w-[140px] items-center gap-1 truncate">
              <MapPin className="h-3 w-3 shrink-0" />
              <span className="truncate">{profile.location}</span>
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
