import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/prose";
import { PublicProfilesDirectory } from "@/components/profiles/public-profiles-directory";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Creator Profiles Directory",
  description:
    "Browse public creator, business, and personal LinkinBio pages made with CodeLove, complete with live profile view counts and shared links.",
  path: "/profiles",
});

export default function ProfilesDirectoryPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd("Profiles", "/profiles")),
        }}
      />
      <PageHero
        eyebrow="Creator Directory"
        title="Public LinkinBio profiles"
        subtitle="Discover creators, developers, and small businesses using LinkinBio — along with live public view counts for every profile."
      />
      <PublicProfilesDirectory />
    </>
  );
}
