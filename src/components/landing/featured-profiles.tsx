"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Eye, Users } from "lucide-react";
import { Container, SectionHeading } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { ProfileDirectoryCard } from "@/components/profiles/profile-directory-card";
import {
  fetchPublicProfiles,
  readCachedProfiles,
  type PublicProfileEntry,
} from "@/lib/public-profiles";

export function FeaturedProfiles() {
  // Start exactly like the static HTML (loading, no list). Reading the sessionStorage cache in the
  // useState initialiser made a refresh within 60 s render different markup than the HTML, so React
  // threw away the whole page (hydration error #418) and re-rendered <html> without the `dark`
  // class: the white flash. The cache is applied right after hydration instead.
  const [profiles, setProfiles] = useState<PublicProfileEntry[] | null>(null);
  const [loading, setLoading] = useState(true);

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

  const topFour = (profiles ?? []).slice(0, 4);
  const totalCount = profiles?.length ?? 0;
  const totalViews = (profiles ?? []).reduce((s, p) => s + p.views, 0);

  return (
    <section id="community-profiles" className="border-y border-border/60 bg-muted/20 py-16 sm:py-24">
      <Container>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="Live Pages"
            title="Featured creator profiles"
            subtitle="Explore real LinkinBio pages created by our community, along with live public view counts."
            className="mb-0"
          />

          <div className="flex flex-wrap items-center gap-3">
            {totalCount > 0 && (
              <div className="inline-flex items-center gap-3 rounded-full border border-border bg-card px-4 py-2 text-xs font-medium text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-primary" />
                  <b className="text-foreground">{totalCount}</b> profiles
                </span>
                <span className="h-3 w-px bg-border" />
                <span className="inline-flex items-center gap-1.5">
                  <Eye className="h-3.5 w-3.5 text-primary" />
                  <b className="text-foreground">{totalViews.toLocaleString()}</b> views
                </span>
              </div>
            )}
            <Link href="/profiles">
              <Button variant="outline" size="sm" className="gap-1.5">
                View all profiles
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {loading ? (
            Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-64 animate-pulse rounded-2xl border border-border bg-card"
              />
            ))
          ) : topFour.length > 0 ? (
            topFour.map((profile) => (
              <ProfileDirectoryCard key={profile.username} profile={profile} />
            ))
          ) : (
            <div className="col-span-full rounded-2xl border border-dashed border-border bg-card/70 p-8 text-center">
              <p className="text-sm font-medium text-foreground">
                Be among the first creators featured here
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Sign in with Google, claim your username, and publish your page in seconds.
              </p>
              <Link href="/login?tab=signup" className="mt-4 inline-block">
                <Button size="sm">Create your LinkinBio</Button>
              </Link>
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
