"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Eye, Heart, Link2, Search, Users } from "lucide-react";
import { Container } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { ProfileDirectoryCard } from "@/components/profiles/profile-directory-card";
import {
  fetchPublicProfiles,
  readCachedProfiles,
  type PublicProfileEntry,
} from "@/lib/public-profiles";

export function PublicProfilesDirectory() {
  // Start exactly like the static HTML (loading, no list). Reading the sessionStorage cache in the
  // useState initialiser made a refresh within 60 s render different markup than the HTML, so React
  // threw away the whole page (hydration error #418) and re-rendered <html> without the `dark`
  // class: the white flash. The cache is applied right after hydration instead.
  const [profiles, setProfiles] = useState<PublicProfileEntry[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<"views" | "recent" | "links">("views");

  useEffect(() => {
    let alive = true;
    const cached = readCachedProfiles();
    if (cached) {
      setProfiles(cached);
      setLoading(false);
    }
    fetchPublicProfiles()
      .then((list) => {
        if (!alive) return;
        setProfiles(list);
      })
      .catch(() => {
        if (!alive) return;
        setProfiles([]);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  const stats = useMemo(() => {
    const list = profiles ?? [];
    return {
      totalProfiles: list.length,
      totalViews: list.reduce((s, p) => s + p.views, 0),
      totalLikes: list.reduce((s, p) => s + p.likes, 0),
      totalLinks: list.reduce((s, p) => s + p.linksCount, 0),
    };
  }, [profiles]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = (profiles ?? []).filter((p) => {
      if (!q) return true;
      return `${p.displayName} ${p.username} ${p.bio} ${p.location}`
        .toLowerCase()
        .includes(q);
    });
    return list.slice().sort((a, b) => {
      const pinDiff = Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned));
      if (pinDiff !== 0) return pinDiff;
      if (sortBy === "recent") return b.updatedAt.localeCompare(a.updatedAt);
      if (sortBy === "links") return b.linksCount - a.linksCount || b.views - a.views;
      return b.views - a.views || b.likes - a.likes || b.linksCount - a.linksCount;
    });
  }, [profiles, query, sortBy]);

  return (
    <section className="py-10 sm:py-14">
      <Container className="space-y-8">
        {/* Aggregate Stats Bar */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="flex items-center gap-3.5 rounded-2xl border border-border bg-card p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Users className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-medium text-muted-foreground">Public Profiles</p>
              <p className="text-2xl font-bold tabular-nums text-foreground">
                {loading ? "—" : stats.totalProfiles.toLocaleString()}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3.5 rounded-2xl border border-border bg-card p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Eye className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-medium text-muted-foreground">Total Views</p>
              <p className="text-2xl font-bold tabular-nums text-foreground">
                {loading ? "—" : stats.totalViews.toLocaleString()}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3.5 rounded-2xl border border-border bg-card p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/10 text-rose-500">
              <Heart className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-medium text-muted-foreground">Profile Likes</p>
              <p className="text-2xl font-bold tabular-nums text-foreground">
                {loading ? "—" : stats.totalLikes.toLocaleString()}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3.5 rounded-2xl border border-border bg-card p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Link2 className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-medium text-muted-foreground">Links Shared</p>
              <p className="text-2xl font-bold tabular-nums text-foreground">
                {loading ? "—" : stats.totalLinks.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search creators by name, @username, bio, or city..."
              className="h-10 w-full rounded-xl border border-border bg-card pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: "views", label: "Most Viewed" },
              { id: "recent", label: "Recently Active" },
              { id: "links", label: "Most Links" },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSortBy(opt.id as typeof sortBy)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  sortBy === opt.id
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-64 animate-pulse rounded-2xl border border-border bg-card"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center">
            <Users className="mx-auto h-8 w-8 text-muted-foreground" />
            <h2 className="mt-3 text-base font-bold text-foreground">
              {query.trim() ? `No creator matched "${query.trim()}"` : "No public profiles yet"}
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Create your own LinkinBio profile and it will appear here automatically with live view stats.
            </p>
            <Link href="/login?tab=signup" className="mt-5 inline-block">
              <Button size="sm">Create Your Profile</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-7">
            {Array.from({ length: Math.ceil(filtered.length / 4) }, (_, rowIdx) => {
              const rowProfiles = filtered.slice(rowIdx * 4, rowIdx * 4 + 4);
              return (
                <div key={`row-${rowIdx}`} className="space-y-7">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {rowProfiles.map((profile) => (
                      <ProfileDirectoryCard
                        key={profile.username}
                        profile={profile}
                        showClicks
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Container>
    </section>
  );
}
