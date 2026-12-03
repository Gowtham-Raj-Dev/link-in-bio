"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronLeft, MessageSquare, Sparkles, Star, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MiniCommunityPost {
  id: string;
  name: string;
  category: string;
  message: string;
}

const FALLBACK_POSTS: MiniCommunityPost[] = [
  {
    id: "f1",
    name: "Community Review",
    category: "New Feature",
    message: "Loving the new separate Mobile & Desktop layouts and Custom Theme Studio!",
  },
  {
    id: "f2",
    name: "Feature Idea",
    category: "Suggestion",
    message: "Share your theme requests, editor ideas, or bug reports directly with Gowtham.",
  },
];

const PROJECT = "codelove-analytics";
const API_KEY = "AIzaSyDxvgBOnJBPpUNgoYk_8Dpk85ahxMrqv5I";
const QUERY_URL = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents:runQuery?key=${API_KEY}`;

/** Bottom-right guided popup introducing recent updates & recent community posts, leading to /community. */
export function CommunityGuidePopup() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [posts, setPosts] = useState<MiniCommunityPost[]>(FALLBACK_POSTS);

  // Hide on community & login pages so it never overlaps the composer or auth form.
  const hiddenRoute = pathname?.startsWith("/community") || pathname?.startsWith("/login");

  useEffect(() => {
    if (hiddenRoute) return;
    try {
      const dismissed = sessionStorage.getItem("linkinbio:guide-dismissed");
      if (!dismissed) {
        const timer = window.setTimeout(() => setOpen(true), 1200);
        return () => window.clearTimeout(timer);
      }
    } catch {
      const timer = window.setTimeout(() => setOpen(true), 1200);
      return () => window.clearTimeout(timer);
    }
  }, [hiddenRoute]);

  useEffect(() => {
    if (hiddenRoute) return;
    let alive = true;
    fetch(QUERY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: "community" }],
          where: {
            compositeFilter: {
              op: "AND",
              filters: [
                { fieldFilter: { field: { fieldPath: "site" }, op: "EQUAL", value: { stringValue: "linkinbio.codelove.in" } } },
                { fieldFilter: { field: { fieldPath: "hidden" }, op: "EQUAL", value: { booleanValue: false } } },
              ],
            },
          },
          orderBy: [{ field: { fieldPath: "createdAt" }, direction: "DESCENDING" }],
          limit: 3,
        },
      }),
    })
      .then((r) => (r.ok ? r.json() : []))
      .then((rows: Array<{ document?: { name?: string; fields?: Record<string, { stringValue?: string }> } }>) => {
        if (!alive || !Array.isArray(rows)) return;
        const parsed = rows
          .map((row) => {
            const f = row.document?.fields;
            const id = row.document?.name?.split("/").pop();
            if (!f || !id || !f.message?.stringValue) return null;
            return {
              id,
              name: f.name?.stringValue || "Visitor",
              category: f.category?.stringValue || "feedback",
              message: f.message.stringValue,
            };
          })
          .filter((x): x is MiniCommunityPost => Boolean(x));
        if (parsed.length > 0) setPosts(parsed.slice(0, 2));
      })
      .catch(() => {
        /* keep fallback cards */
      });
    return () => {
      alive = false;
    };
  }, [hiddenRoute]);

  if (hiddenRoute) return null;

  const dismiss = () => {
    setOpen(false);
    try {
      sessionStorage.setItem("linkinbio:guide-dismissed", "1");
    } catch {
      // ignore
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2 sm:bottom-6 sm:right-6">
      <AnimatePresence mode="wait">
        {open ? (
          <motion.div
            key="guide-card"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className="w-[calc(100vw-2rem)] max-w-[350px] overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-2xl shadow-black/35"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border bg-muted/60 px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="brand-gradient flex h-6 w-6 items-center justify-center rounded-lg text-white">
                  <Sparkles className="h-3.5 w-3.5" />
                </span>
                <span className="text-xs font-bold tracking-tight">
                  {step === 0
                    ? "What's New in LinkinBio"
                    : step === 1
                      ? "Community & Reviews"
                      : "Join the Community"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-medium text-muted-foreground">
                  {step + 1} / 3
                </span>
                <button
                  type="button"
                  onClick={dismiss}
                  aria-label="Close popup"
                  className="cursor-pointer rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="p-4">
              {step === 0 && (
                <div className="space-y-3">
                  <p className="text-sm font-semibold leading-snug">
                    Custom Theme Studio &amp; Separate Mobile/Desktop Designs
                  </p>
                  <ul className="space-y-2 text-xs text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                      <span>24 built-in themes + full Custom Theme Designer</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                      <span>Separate Mobile &amp; Desktop layouts with live switcher</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                      <span>7 Google Fonts, Glow Orbs, Dots &amp; Wave overlays</span>
                    </li>
                  </ul>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-2.5">
                  <p className="text-xs font-medium text-muted-foreground">
                    Recent community messages, feature requests &amp; reviews:
                  </p>
                  {posts.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-xl border border-border bg-background/80 p-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-semibold">{p.name}</span>
                        <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold capitalize text-primary">
                          {p.category}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                        {p.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {step === 2 && (
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-amber-400">
                    <Star className="h-4 w-4 fill-current" />
                    <span className="text-xs font-semibold text-foreground">
                      Share feedback, reviews or feature ideas
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Want a new theme, custom block, or desktop layout? Post on the Community board — your message also syncs to{" "}
                    <span className="font-medium text-foreground">codelove.in/community</span> and Gowtham replies directly!
                  </p>
                </div>
              )}

              {/* Step Progress + Navigation */}
              <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3">
                <div className="flex items-center gap-1.5">
                  {[0, 1, 2].map((i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setStep(i)}
                      aria-label={`Step ${i + 1}`}
                      className={`h-1.5 cursor-pointer rounded-full transition-all ${
                        step === i ? "w-5 bg-primary" : "w-1.5 bg-border hover:bg-muted-foreground"
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  {step > 0 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-8 px-2.5 text-xs"
                      onClick={() => setStep((s) => s - 1)}
                    >
                      <ChevronLeft className="h-3.5 w-3.5" /> Back
                    </Button>
                  )}
                  {step < 2 ? (
                    <Button
                      type="button"
                      size="sm"
                      className="h-8 px-3 text-xs"
                      onClick={() => setStep((s) => s + 1)}
                    >
                      Next <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  ) : (
                    <Link href="/community" onClick={dismiss}>
                      <Button size="sm" className="h-8 px-3 text-xs">
                        <MessageSquare className="h-3.5 w-3.5" /> Open Community
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.button
            key="guide-pill"
            type="button"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            onClick={() => {
              setStep(0);
              setOpen(true);
            }}
            className="flex cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-xs font-semibold text-foreground shadow-xl shadow-black/25 transition-all hover:border-primary/50 hover:shadow-primary/15"
          >
            <span className="brand-gradient flex h-5 w-5 items-center justify-center rounded-full text-white">
              <MessageSquare className="h-3 w-3" />
            </span>
            Updates &amp; Community
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
