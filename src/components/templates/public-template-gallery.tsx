"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TemplateGallery } from "./template-gallery";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** The template gallery on the public /templates page. "Use this template"
 *  goes through sign-up (or straight in, when already signed in) and lands
 *  on the dashboard with the template applied. */
export function PublicTemplateGallery() {
  return (
    <TemplateGallery
      headingLevel="h2"
      renderAction={(tpl) => (
        <Link
          href={`/login?tab=signup&redirect=${encodeURIComponent(`/dashboard/themes?template=${tpl.id}`)}`}
          className={cn(buttonVariants({ size: "sm" }), "w-full")}
          aria-label={`Use the ${tpl.name} link in bio template`}
        >
          Use this template <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      )}
    />
  );
}
