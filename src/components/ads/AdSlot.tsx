"use client";

import { useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ADSTERRA, type BannerSize } from "@/lib/adsterra";
import styles from "./AdSlot.module.css";

type Props = {
  kind: "banner";
  size: BannerSize | "responsive";
  className?: string;
  reserve?: boolean;
  hideLabel?: boolean;
};

const SIZES: Record<BannerSize, [number, number]> = {
  "728x90": [728, 90],
  "468x60": [468, 60],
  "320x50": [320, 50],
  "300x250": [300, 250],
  "160x600": [160, 600],
  "160x300": [160, 300],
};

const EMPTY_CHECK_MS = 15000;

export function adsAllowed() {
  if (!ADSTERRA.enabled) return false;
  try {
    if (window.parent !== window) return false;
  } catch {
    return false;
  }
  const q = location.search;
  if (/[?&]ads=off/.test(q)) return false;
  // Keep creators' public bio pages (/u/<username>) clean and distraction-free.
  if (location.pathname.startsWith("/u/")) return false;
  return true;
}

const HEAD = `<meta charset="utf-8"><base target="_blank"><style>html,body{margin:0;padding:0;background:transparent;overflow:hidden}body{display:flex;justify-content:center}</style>`;

function bannerDoc(key: string, w: number, h: number, page: string, slotId: string) {
  const safePage = page.replace(/[^a-zA-Z0-9/_-]/g, "").slice(0, 60);
  const safeSlot = slotId.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 24);
  return `<!doctype html><html><head>${HEAD}</head><body><script>atOptions={'key':'${key}','format':'iframe','height':${h},'width':${w},'params':{'page':'${safePage}','slot':'${safeSlot}'}};</script><script data-cfasync="false" src="${ADSTERRA.bannerHost}${key}"></script></body></html>`;
}

function useWhenNear(ref: React.RefObject<HTMLElement | null>, on: boolean) {
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (!on || near || !ref.current) return;
    const el = ref.current;
    let io: IntersectionObserver | null = null;
    const watch = () => {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            setNear(true);
            io?.disconnect();
          }
        },
        { rootMargin: "400px 0px" }
      );
      io.observe(el);
    };
    if (document.readyState === "complete") watch();
    else window.addEventListener("load", watch, { once: true });
    return () => {
      window.removeEventListener("load", watch);
      io?.disconnect();
    };
  }, [on, near, ref]);
  return near;
}

export function AdSlot(props: Props) {
  const pathname = usePathname() || "/";
  const slotId = useId();
  const boxRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [allowed, setAllowed] = useState(false);
  const [decided, setDecided] = useState(false);
  const [size, setSize] = useState<BannerSize | null>(props.size !== "responsive" ? props.size : null);
  const [empty, setEmpty] = useState(false);

  useEffect(() => {
    setDecided(true);
    setEmpty(false);
    if (!adsAllowed()) return;
    setAllowed(true);
    const wide = boxRef.current?.parentElement?.clientWidth ?? window.innerWidth;
    setSize(props.size === "responsive" ? (wide >= 740 ? "728x90" : wide >= 490 ? "468x60" : "320x50") : props.size);
  }, [props.size, pathname]);

  const near = useWhenNear(boxRef, allowed && !empty);

  useEffect(() => {
    if (!near) return;
    const frame = frameRef.current;
    const timer = window.setTimeout(() => {
      try {
        const doc = frame?.contentDocument;
        if (!doc) return;
        const filled = Array.from(doc.querySelectorAll("iframe, img, a")).some(
          (n) => (n as HTMLElement).getBoundingClientRect().height > 10
        );
        if (!filled && !props.reserve) setEmpty(true);
      } catch {
        /* cross-origin ad loaded */
      }
    }, EMPTY_CHECK_MS);
    return () => window.clearTimeout(timer);
  }, [near, props.reserve]);

  if (empty || (decided && !allowed) || (!decided && !props.reserve)) return null;
  if (!size) return <div ref={boxRef} className={styles.slot} />;
  if (!ADSTERRA.banners[size]) return null;

  const [w, h] = SIZES[size];
  const sandbox = "allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox";

  return (
    <div ref={boxRef} className={`${styles.slot} ${size === "320x50" ? styles.slotCompact : ""} ${props.className ?? ""}`}>
      {!props.hideLabel && <span className={styles.label}>Advertisement</span>}
      <div className={styles.box} style={{ width: w, height: h }}>
        {near && (
          <iframe
            key={`${size}-${pathname}-${slotId}`}
            ref={frameRef}
            title="Advertisement"
            className={styles.frame}
            width={w}
            height={h}
            srcDoc={bannerDoc(ADSTERRA.banners[size], w, h, pathname, slotId)}
            sandbox={sandbox}
            scrolling="no"
          />
        )}
      </div>
    </div>
  );
}
