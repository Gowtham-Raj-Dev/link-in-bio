"use client";

import { useMemo, useState } from "react";
import { Check, Monitor, Smartphone } from "lucide-react";
import { TemplatePreview } from "./template-preview";
import { PROFILE_FONTS_URL } from "@/lib/themes";
import {
  TEMPLATE_CATEGORIES,
  TEMPLATES,
  templatePreviewData,
  templateThemeName,
  type PageTemplate,
  type TemplateCategory,
} from "@/lib/templates";
import { cn } from "@/lib/utils";

type Filter = "All" | TemplateCategory;

/** Filterable grid of every template, each drawn as a real page preview.
 *  `renderAction` supplies the card's button (apply in the dashboard, sign up
 *  on the public page). */
export function TemplateGallery({
  renderAction,
  activeId,
  columns = "sm:grid-cols-2 lg:grid-cols-3",
  desktopColumns = "md:grid-cols-2",
  headingLevel = "h3",
}: {
  renderAction: (tpl: PageTemplate) => React.ReactNode;
  activeId?: string;
  columns?: string;
  /** Grid used while the Desktop previews are shown (they need more width). */
  desktopColumns?: string;
  headingLevel?: "h2" | "h3";
}) {
  const [filter, setFilter] = useState<Filter>("All");
  const [device, setDevice] = useState<"mobile" | "desktop">("mobile");
  const shown = useMemo(
    () => (filter === "All" ? TEMPLATES : TEMPLATES.filter((t) => t.category === filter)),
    [filter]
  );
  const previews = useMemo(
    () => Object.fromEntries(TEMPLATES.map((t) => [t.id, templatePreviewData(t)])),
    []
  );
  const Heading = headingLevel;

  return (
    <div className="space-y-5">
      <link rel="stylesheet" href={PROFILE_FONTS_URL} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Template categories">
          {(["All", ...TEMPLATE_CATEGORIES] as Filter[]).map((cat) => {
            const count = cat === "All" ? TEMPLATES.length : TEMPLATES.filter((t) => t.category === cat).length;
            const selected = filter === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setFilter(cat)}
                className={cn(
                  "cursor-pointer rounded-full border px-3.5 py-1 text-xs font-medium transition-colors",
                  selected
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                )}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>
        <div className="inline-flex rounded-xl border border-border bg-card p-1 shadow-sm">
          {(
            [
              { id: "mobile", label: "Mobile", Icon: Smartphone },
              { id: "desktop", label: "Desktop", Icon: Monitor },
            ] as const
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={device === id}
              onClick={() => setDevice(id)}
              className={cn(
                "flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-all",
                device === id
                  ? "bg-zinc-900 text-white dark:bg-white dark:text-black"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className={cn("grid grid-cols-1 gap-5", device === "desktop" ? desktopColumns : columns)}>
        {shown.map((tpl) => {
          const active = activeId === tpl.id;
          return (
            <article
              key={tpl.id}
              className={cn(
                "group flex flex-col overflow-hidden rounded-2xl border-2 bg-card transition-all",
                active ? "border-primary shadow-lg shadow-primary/20" : "border-border hover:border-primary/40"
              )}
            >
              <div className="relative overflow-hidden">
                {device === "mobile" ? (
                  <div className="flex justify-center bg-muted/50 px-4 py-5">
                    <div className="w-[64%] max-w-[230px] overflow-hidden rounded-[1.6rem] border-4 border-zinc-900 shadow-xl shadow-black/25">
                      <TemplatePreview data={previews[tpl.id]} device="mobile" />
                    </div>
                  </div>
                ) : (
                  <TemplatePreview data={previews[tpl.id]} device="desktop" />
                )}
                {active && (
                  <span className="brand-gradient absolute right-3 top-3 flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold text-white shadow">
                    <Check className="h-3 w-3" /> In use
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col gap-3 border-t border-border p-4">
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <Heading className="truncate text-sm font-semibold">{tpl.name}</Heading>
                    <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                      {tpl.category}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-primary">For {tpl.bestFor}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{tpl.description}</p>
                  <p className="mt-1.5 text-[11px] text-muted-foreground/80">Theme: {templateThemeName(tpl)}</p>
                </div>
                <div className="mt-auto">{renderAction(tpl)}</div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
