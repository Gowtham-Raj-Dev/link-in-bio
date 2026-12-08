import { doc, setDoc, increment, type Firestore } from "firebase/firestore";

/**
 * Real per-day counters, stored next to the running totals in
 * analytics/{username}:
 *   dailyViews:  { "YYYY-MM-DD": n }   (IST day)
 *   dailyClicks: { "YYYY-MM-DD": n }
 * Days with no entry had no recorded views/clicks; days before the first
 * entry have no history at all (counting started then).
 */
export type DailyField = "dailyViews" | "dailyClicks";
export type DailyCounts = Record<string, number>;

const IST_PARTS = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Day key ("YYYY-MM-DD") for the given moment in India time. */
export function istDayKey(date: Date = new Date()): string {
  const parts = IST_PARTS.formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** The last `days` IST day keys, oldest first, ending today. */
export function lastIstDays(days: number, now: Date = new Date()): string[] {
  const keys: string[] = [];
  for (let i = days - 1; i >= 0; i--) {
    // IST has no daylight saving, so stepping back whole days is exact.
    keys.push(istDayKey(new Date(now.getTime() - i * 86_400_000)));
  }
  return keys;
}

/** Turn a day key into a short label, e.g. "Mon" or "8 Dec". */
export function dayLabel(key: string, style: "weekday" | "date"): string {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return style === "weekday"
    ? date.toLocaleDateString("en-IN", { weekday: "short", timeZone: "UTC" })
    : date.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
}

/** Keep only well-formed "YYYY-MM-DD": number entries from a Firestore map. */
export function readDaily(value: unknown): DailyCounts {
  const out: DailyCounts = {};
  if (!value || typeof value !== "object") return out;
  for (const [key, n] of Object.entries(value as Record<string, unknown>)) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(key) && typeof n === "number" && n > 0) out[key] = n;
  }
  return out;
}

// Once the server refuses the daily field (rules not updated yet), stop
// sending it for the rest of this page visit.
let dailyRefused = false;

/**
 * Add the given total increments to analytics/{username} and, alongside,
 * +1 for today in the daily map. If the security rules don't allow the daily
 * map yet, retry with the totals alone so total counting never breaks.
 */
export async function bumpAnalytics(
  db: Firestore,
  username: string,
  totals: Record<string, unknown>,
  dailyField: DailyField
): Promise<void> {
  const ref = doc(db, "analytics", username);
  if (!dailyRefused) {
    try {
      await setDoc(
        ref,
        { ...totals, [dailyField]: { [istDayKey()]: increment(1) } },
        { merge: true }
      );
      return;
    } catch (err) {
      if ((err as { code?: string } | null)?.code !== "permission-denied") throw err;
      dailyRefused = true;
    }
  }
  await setDoc(ref, totals, { merge: true });
}
