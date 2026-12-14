"use client";

import { useEffect, useRef, useState } from "react";
import { AdNote } from "@/components/ads/AdNote";
import { AdSlot, adsAllowed } from "@/components/ads/AdSlot";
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
  const ref = useRef<HTMLDivElement>(null);
  const [allowed, setAllowed] = useState(false);
  const [cols, setCols] = useState(count);

  useEffect(() => {
    const ok = adsAllowed();
    setAllowed(ok);
    if (!ok) return;
    const measure = () => {
      const w = ref.current?.clientWidth ?? window.innerWidth;
      const fit = Math.max(1, Math.min(count, Math.floor((w + 12) / (320 + 12))));
      setCols(fit);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [count]);

  if (!allowed) return <div ref={ref} />;

  return (
    <div ref={ref} className={styles.dashStripWrap} aria-label="Advertisements">
      <div className={styles.dashStripHead}>
        <span className={styles.label}>Sponsored</span>
      </div>
      <div className={styles.dashSingleRow}>
        {Array.from({ length: cols }, (_, i) => (
          <div key={`dash-s-${i}`} className={styles.dashMiniCell}>
            <AdSlot kind="banner" size="320x50" reserve hideLabel />
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Full bottom multi-ad placement for Dashboard pages:
 * compact 300×250 cards + compact 320×50 mini banners without squeezing the editor.
 */
export function DashboardBottomAds() {
  const ref = useRef<HTMLElement>(null);
  const [allowed, setAllowed] = useState(false);
  const [boxCols, setBoxCols] = useState(3);
  const [stripCols, setStripCols] = useState(3);

  useEffect(() => {
    const ok = adsAllowed();
    setAllowed(ok);
    if (!ok) return;
    const measure = () => {
      const w = ref.current?.clientWidth ?? window.innerWidth;
      setBoxCols(Math.max(1, Math.min(3, Math.floor((w + 14) / (300 + 14)))));
      setStripCols(Math.max(1, Math.min(3, Math.floor((w + 12) / (320 + 12)))));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  if (!allowed) return <section ref={ref} aria-hidden="true" />;

  return (
    <section ref={ref} className={styles.dashBottomWrap} aria-label="Advertisements">
      <AdNote short />
      <div className={styles.dashMiniGrid}>
        {Array.from({ length: boxCols }, (_, i) => (
          <div key={`dash-b-${i}`} className={styles.dashMiniCell}>
            <AdSlot kind="banner" size="300x250" reserve hideLabel={i > 0} />
          </div>
        ))}
      </div>
      <div className={styles.dashSingleRow}>
        {Array.from({ length: stripCols }, (_, i) => (
          <div key={`dash-f-${i}`} className={styles.dashMiniCell}>
            <AdSlot kind="banner" size="320x50" reserve hideLabel />
          </div>
        ))}
      </div>
    </section>
  );
}
