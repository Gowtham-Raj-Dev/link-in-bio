"use client";

import { useEffect } from "react";
import { ADSTERRA } from "@/lib/adsterra";
import { adsAllowed } from "@/components/ads/AdSlot";

/**
 * Loads the Adsterra Social Bar script once on marketing/dashboard pages when enabled.
 * Never loads on public /u/<username> creator bio pages, inside iframes, or with ?ads=off.
 * Set `ADSTERRA.socialBarEnabled = false` in src/lib/adsterra.ts to turn it off anytime.
 */
export function SocialBarAd() {
  useEffect(() => {
    if (!ADSTERRA.socialBarEnabled || !ADSTERRA.socialBarSrc || !adsAllowed()) return;
    if (document.querySelector('script[data-lib-socialbar="1"]')) return;

    const inject = () => {
      if (document.querySelector('script[data-lib-socialbar="1"]') || !adsAllowed()) return;
      const s = document.createElement("script");
      s.dataset.libSocialbar = "1";
      s.setAttribute("data-cfasync", "false");
      s.src = ADSTERRA.socialBarSrc;
      s.async = true;
      document.body.appendChild(s);
    };

    if (document.readyState === "complete") inject();
    else window.addEventListener("load", inject, { once: true });

    return () => window.removeEventListener("load", inject);
  }, []);

  return null;
}
