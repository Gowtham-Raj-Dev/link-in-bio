"use client";

import { useEffect, useState } from "react";
import { AdNote } from "@/components/ads/AdNote";
import { AdSlot, adsAllowed } from "@/components/ads/AdSlot";
import styles from "./AdSlot.module.css";

/**
 * Compact multi-banner strip for the Dashboard — places multiple small 320×50
 * banners cleanly across a single responsive grid row with zero horizontal clipping.
 */
export function DashboardCompactStrip({ count = 3 }: { count?: number }) {
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    setAllowed(adsAllowed());
  }, []);

  if (!allowed) return null;

  return (
    <div className={styles.dashStripWrap} aria-label="Advertisements">
      <div className={styles.dashStripHead}>
        <span className={styles.label}>Sponsored</span>
      </div>
      <div className={styles.dashStripGrid}>
        {Array.from({ length: count }, (_, i) => (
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
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    setAllowed(adsAllowed());
  }, []);

  if (!allowed) return null;

  return (
    <section className={styles.dashBottomWrap} aria-label="Advertisements">
      <AdNote short />
      <div className={styles.dashMiniGrid}>
        {Array.from({ length: 4 }, (_, i) => (
          <div key={`dash-b-${i}`} className={styles.dashMiniCell}>
            <AdSlot kind="banner" size="300x250" reserve hideLabel={i > 0} />
          </div>
        ))}
      </div>
      <div className={styles.dashStripGrid}>
        {Array.from({ length: 3 }, (_, i) => (
          <div key={`dash-f-${i}`} className={styles.dashMiniCell}>
            <AdSlot kind="banner" size="320x50" reserve hideLabel />
          </div>
        ))}
      </div>
    </section>
  );
}
