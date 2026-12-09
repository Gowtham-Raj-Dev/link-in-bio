"use client";

import { useEffect, useRef, useState } from "react";
import { AdNote } from "@/components/ads/AdNote";
import { AdSlot, adsAllowed } from "@/components/ads/AdSlot";
import { type BannerSize } from "@/lib/adsterra";
import styles from "./AdSlot.module.css";

/**
 * Fixed right-hand skyscraper column in the dashboard (>= 1280px, no scrollbar).
 * Auto-fits 160×600 and 160×300 tall banners to the exact viewport height.
 */
export function DashboardSideAds() {
  const ref = useRef<HTMLElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const [off, setOff] = useState(false);
  const [items, setItems] = useState<BannerSize[]>([]);

  useEffect(() => {
    if (!adsAllowed()) {
      setOff(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const gap = 8;
    const measure = () => {
      if (window.innerWidth < 1280) {
        setItems([]);
        return;
      }
      const totalH = el.clientHeight;
      const headH = headRef.current?.offsetHeight ?? 76;
      const avail = totalH - 24 - headH - 20;
      const out: BannerSize[] = [];
      let used = 0;
      if (avail >= 600) {
        out.push("160x600");
        used = 600;
      }
      while (used + 300 + (out.length ? gap : 0) <= avail && out.length < 3) {
        out.push("160x300");
        used += 300 + (out.length > 1 ? gap : 0);
      }
      if (!out.length && avail >= 300) out.push("160x300");
      setItems(out);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  if (off) return null;

  return (
    <aside ref={ref} className={styles.dashRail} aria-label="Advertisements">
      <div ref={headRef} style={{ width: "100%" }}>
        <AdNote short />
      </div>
      {items.length > 0 && (
        <div className={styles.dashRailList}>
          {items.map((size, i) => (
            <AdSlot key={`${size}-${i}`} kind="banner" size={size} reserve hideLabel={i > 0} />
          ))}
        </div>
      )}
    </aside>
  );
}
