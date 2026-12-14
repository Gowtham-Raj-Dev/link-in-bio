"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AdNote } from "@/components/ads/AdNote";
import { AdSlot, adsAllowed } from "@/components/ads/AdSlot";
import type { BannerSize } from "@/lib/adsterra";
import styles from "./AdSlot.module.css";

/**
 * Single horizontal row of small 320×50 ads. Automatically fits as many
 * unclipped 320×50 banners as fit cleanly on ONE row without wrapping to a 2nd line.
 */
export function SmallAdsRow({ label = "Sponsored" }: { label?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [allowed, setAllowed] = useState(false);
  const [cols, setCols] = useState(3);

  useEffect(() => {
    const ok = adsAllowed();
    setAllowed(ok);
    if (!ok) return;
    const measure = () => {
      const w = ref.current?.clientWidth ?? window.innerWidth;
      const fit = Math.max(1, Math.min(4, Math.floor((w + 12) / (320 + 12))));
      setCols(fit);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  if (!allowed) return <div ref={ref} />;

  return (
    <div ref={ref} className={styles.dashStripWrap} aria-label="Advertisements">
      <div className={styles.dashStripHead}>
        <span className={styles.label}>{label}</span>
      </div>
      <div className={styles.dashSingleRow}>
        {Array.from({ length: cols }, (_, i) => (
          <div key={`small-${i}`} className={styles.dashMiniCell}>
            <AdSlot kind="banner" size="320x50" reserve hideLabel />
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Compact multi-banner strip for the Dashboard — places multiple small 320×50
 * banners cleanly across a single responsive row with zero horizontal clipping.
 */
export function DashboardCompactStrip({ count = 3 }: { count?: number }) {
  const pathname = usePathname() || "/dashboard";
  const ref = useRef<HTMLDivElement>(null);
  const [allowed, setAllowed] = useState(false);
  const [cols, setCols] = useState(count);
  const [wide, setWide] = useState(true);

  useEffect(() => {
    const ok = adsAllowed();
    setAllowed(ok);
    if (!ok) return;
    const measure = () => {
      const w = ref.current?.clientWidth ?? window.innerWidth;
      setWide(w >= 820);
      setCols(Math.max(1, Math.min(count, Math.floor((w + 12) / (320 + 12)))));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [count]);

  if (!allowed) return <div ref={ref} />;

  // Vary zone mix across dashboard routes so different pages trigger distinct Adsterra zones cleanly on one row.
  const routeIdx = Math.abs(Array.from(pathname).reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 0)) % 3;
  const sizes: BannerSize[] =
    wide && routeIdx === 1
      ? ["468x60", "320x50"]
      : wide && routeIdx === 2
        ? ["320x50", "468x60"]
        : Array.from({ length: cols }, () => "320x50" as BannerSize);

  return (
    <div ref={ref} className={styles.dashStripWrap} aria-label="Advertisements">
      <div className={styles.dashStripHead}>
        <span className={styles.label}>Sponsored</span>
      </div>
      <div className={styles.dashSingleRow}>
        {sizes.map((sz, i) => (
          <div key={`${pathname}-${sz}-${i}`} className={styles.dashMiniCell}>
            <AdSlot kind="banner" size={sz} reserve hideLabel />
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Full bottom multi-ad placement for Dashboard pages:
 * compact 300×250 / 160×300 / 728×90 combinations that refresh cleanly per route.
 */
export function DashboardBottomAds() {
  const pathname = usePathname() || "/dashboard";
  const ref = useRef<HTMLElement>(null);
  const [allowed, setAllowed] = useState(false);
  const [boxCols, setBoxCols] = useState(3);
  const [stripCols, setStripCols] = useState(3);
  const [wide, setWide] = useState(true);

  useEffect(() => {
    const ok = adsAllowed();
    setAllowed(ok);
    if (!ok) return;
    const measure = () => {
      const w = ref.current?.clientWidth ?? window.innerWidth;
      setWide(w >= 760);
      setBoxCols(Math.max(1, Math.min(3, Math.floor((w + 14) / (300 + 14)))));
      setStripCols(Math.max(1, Math.min(3, Math.floor((w + 12) / (320 + 12)))));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  if (!allowed) return <section ref={ref} aria-hidden="true" />;

  const routeIdx = Math.abs(Array.from(pathname).reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 0)) % 3;
  const topBoxes: BannerSize[] =
    wide && routeIdx === 1 && boxCols >= 3
      ? ["160x300", "300x250", "160x300"]
      : wide && routeIdx === 2 && boxCols >= 3
        ? ["300x250", "160x300", "300x250"]
        : Array.from({ length: boxCols }, () => "300x250" as BannerSize);

  return (
    <section ref={ref} className={styles.dashBottomWrap} aria-label="Advertisements">
      <AdNote short />
      <div className={styles.dashMiniGrid}>
        {topBoxes.map((sz, i) => (
          <div key={`${pathname}-b-${sz}-${i}`} className={styles.dashMiniCell}>
            <AdSlot kind="banner" size={sz} reserve hideLabel={i > 0} />
          </div>
        ))}
      </div>
      {wide && routeIdx === 2 && (
        <div className={styles.dashSingleRow}>
          <AdSlot kind="banner" size="728x90" reserve hideLabel />
        </div>
      )}
      <div className={styles.dashSingleRow}>
        {Array.from({ length: stripCols }, (_, i) => (
          <div key={`${pathname}-f-${i}`} className={styles.dashMiniCell}>
            <AdSlot kind="banner" size="320x50" reserve hideLabel />
          </div>
        ))}
      </div>
    </section>
  );
}
