"use client";

import { useEffect, useRef, useState } from "react";
import { ProfileView } from "@/components/profile/profile-view";
import { cn } from "@/lib/utils";
import type { AppData } from "@/lib/types";

/** Virtual page sizes the preview is drawn at before being scaled down. */
const SIZES = {
  mobile: { width: 390, height: 780 },
  desktop: { width: 1200, height: 780 },
} as const;

/** A real bio page (the same ProfileView visitors see) drawn at phone or
 *  desktop size and scaled to fit its box. Give it a width via className;
 *  the height follows the device's aspect ratio. */
export function TemplatePreview({
  data,
  device = "mobile",
  className,
}: {
  data: AppData;
  device?: "mobile" | "desktop";
  className?: string;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const size = SIZES[device];
  // First paint (and the static HTML) uses a typical card width; the real
  // width is measured right after mount.
  const [scale, setScale] = useState(device === "mobile" ? 0.6 : 0.24);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      if (w > 0) setScale(w / size.width);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [size.width]);

  return (
    <div
      ref={boxRef}
      aria-hidden="true"
      className={cn("pointer-events-none relative w-full overflow-hidden", className)}
      style={{ aspectRatio: `${size.width} / ${size.height}` }}
    >
      <div
        className="absolute left-0 top-0 flex flex-col overflow-hidden"
        style={{
          width: size.width,
          height: size.height,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
        }}
      >
        <ProfileView data={data} preview previewDevice={device} skipFontLink />
      </div>
    </div>
  );
}
