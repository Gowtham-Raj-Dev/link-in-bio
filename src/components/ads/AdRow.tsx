"use client";

import { useEffect, useRef, useState } from "react";
import { AdNote } from "@/components/ads/AdNote";
import { AdSlot, adsAllowed } from "@/components/ads/AdSlot";
import styles from "./AdSlot.module.css";

/**
 * Full-width non-intrusive ad row between sections:
 * - "strip": 728×90 on desktop (>= 760px), 468×60 on tablet (500–759px), or `mobileCount` compact 320×50 on phones.
 * - "boxes": mixed 300×250 boxes (up to `max`) on desktop/tablet, or `mobileCount` compact 320×50 on phones.
 */
export function AdRow({
  kind = "boxes",
  max = 4,
  mobileCount = 4,
}: {
  kind?: "boxes" | "strip";
  max?: number;
  mobileCount?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    setAllowed(adsAllowed());
    const measure = () => setWidth(ref.current?.clientWidth ?? window.innerWidth);
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  if (!allowed && width === 0) return <div ref={ref} />;
  if (!allowed) return null;

  const narrow = width < 600;
  const boxCount = Math.max(1, Math.min(max, Math.floor((width - 32 + 16) / (300 + 16))));

  return (
    <div ref={ref} className={styles.rowWide} data-ad-row="">
      {narrow ? (
        <div className={styles.rowInner} style={{ width: "100%", maxWidth: 420 }}>
          <AdNote short />
          <span className={`${styles.label} ${styles.rowMobileLabel}`}>Advertisement</span>
          <div className={styles.rowMobileStack}>
            {Array.from({ length: mobileCount }, (_, i) => (
              <AdSlot key={`m-${i}`} kind="banner" size="320x50" hideLabel />
            ))}
          </div>
        </div>
      ) : kind === "strip" ? (
        <div className={styles.rowInner}>
          <AdNote />
          <div className={styles.rowBoxes}>
            {width >= 1060 ? (
              <>
                <AdSlot kind="banner" size="728x90" />
                <AdSlot kind="banner" size="320x50" hideLabel />
              </>
            ) : width >= 760 ? (
              <AdSlot kind="banner" size="728x90" />
            ) : (
              <AdSlot kind="banner" size="468x60" />
            )}
          </div>
        </div>
      ) : (
        <div className={styles.rowInner}>
          <AdNote />
          <div className={styles.rowBoxes}>
            {Array.from({ length: boxCount }, (_, i) => (
              <AdSlot key={`b-${i}`} kind="banner" size="300x250" hideLabel={i > 0} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
