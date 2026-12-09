"use client";

import { useEffect, useState } from "react";
import { adsAllowed } from "@/components/ads/AdSlot";
import styles from "./AdSlot.module.css";

/** Honest note beside ad rows so users understand why ads are present and that they won't interrupt. */
export function AdNote({ short = false }: { short?: boolean }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    setShow(adsAllowed());
  }, []);
  if (!show) return null;
  return (
    <p className={styles.note}>
      <b>Sorry for the ads.</b>{" "}
      {short
        ? "We don't pick them, the ad network does. They help keep LinkinBio free, placed so they won't disturb you."
        : "We don't choose these ads ourselves; the ad network decides what shows here. They help cover hosting costs so LinkinBio stays free, and we placed them out of your way."}
    </p>
  );
}
