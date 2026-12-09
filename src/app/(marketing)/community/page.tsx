import type { Metadata } from "next";
import { Container } from "@/components/ui/section";
import CommunityBoard from "@/components/CommunityBoard";
import { AdRow } from "@/components/ads/AdRow";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Community Messages — Theme Requests & Feedback",
  description:
    "Share feedback, request new bio page themes or social blocks, or report bugs for LinkinBio.",
  path: "/community",
});

export default function CommunityPage() {
  return (
    <Container className="pt-28 pb-16 sm:pt-32">
      <CommunityBoard
        site="linkinbio.codelove.in"
        siteName="Link in Bio"
        subtitle="Request new bio page themes, link blocks, analytics features, or report editor issues. Replies from Gowtham appear right here."
        topics={["New Themes", "Profile Editor", "Analytics", "Custom Links", "Bug Report"]}
        placeholder="What theme, block, or improvement would make your Link in Bio page better?"
        theme="auto"
        accent="#6366f1"
        accentInk="#ffffff"
      />
      <div className="mt-10">
        <AdRow kind="strip" />
      </div>
    </Container>
  );
}
