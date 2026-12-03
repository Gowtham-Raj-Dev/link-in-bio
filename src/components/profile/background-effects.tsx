"use client";

import { motion } from "framer-motion";
import { getTheme } from "@/lib/themes";

export function BackgroundEffects({
  themeId,
  style,
  accentColor,
}: {
  themeId: string;
  style?: "solid" | "bubbles" | "dots" | "waves";
  accentColor?: string;
}) {
  if (!style || style === "solid") return null;

  const theme = getTheme(themeId);
  const color = accentColor || theme.accent;

  if (style === "dots") {
    return (
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `radial-gradient(${color} 2px, transparent 2px)`,
          backgroundSize: "26px 26px",
          opacity: 0.24,
        }}
      />
    );
  }

  if (style === "waves") {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <svg
          viewBox="0 0 1440 360"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 h-[55%] w-full"
        >
          <path
            fill={color}
            fillOpacity="0.18"
            d="M0,160L48,144C96,128,192,96,288,106.7C384,117,480,171,576,165.3C672,160,768,96,864,85.3C960,75,1056,117,1152,133.3C1248,149,1344,139,1392,133.3L1440,128L1440,360L0,360Z"
          />
          <path
            fill={color}
            fillOpacity="0.12"
            d="M0,224L48,213.3C96,203,192,181,288,186.7C384,192,480,224,576,234.7C672,245,768,235,864,208C960,181,1056,139,1152,133.3C1248,128,1344,160,1392,176L1440,192L1440,360L0,360Z"
          />
        </svg>
        <div
          className="absolute -right-24 -top-24 h-72 w-72 rounded-full blur-[90px]"
          style={{ background: color, opacity: 0.14 }}
        />
      </div>
    );
  }

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div
        className="absolute -left-[18%] top-[5%] h-[50vw] max-h-[480px] w-[50vw] max-w-[480px] rounded-full blur-[80px]"
        style={{ background: color, opacity: 0.3 }}
        animate={{
          x: [0, 36, 0],
          y: [0, 44, 0],
          scale: [1, 1.08, 1],
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.div
        className="absolute -right-[15%] top-[35%] h-[44vw] max-h-[400px] w-[44vw] max-w-[400px] rounded-full blur-[70px]"
        style={{ background: theme.accent, opacity: 0.22 }}
        animate={{
          x: [0, -28, 0],
          y: [0, -52, 0],
          scale: [1, 1.15, 1],
        }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 2 }}
      />

      <motion.div
        className="absolute -bottom-[10%] left-[20%] h-[55vw] max-h-[540px] w-[55vw] max-w-[540px] rounded-full blur-[90px]"
        style={{ background: color, opacity: 0.22 }}
        animate={{
          x: [0, 40, 0],
          y: [0, -24, 0],
          scale: [1, 1.05, 1],
        }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 1 }}
      />
    </div>
  );
}
