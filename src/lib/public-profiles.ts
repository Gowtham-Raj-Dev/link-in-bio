"use client";

import { collection, doc, getDoc, getDocs, increment, setDoc } from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase";
import { getTheme } from "@/lib/themes";
import type { AppData } from "@/lib/types";

export interface PublicProfileEntry {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  avatar: string;
  location: string;
  website: string;
  themeId: string;
  accentColor: string;
  coverBackground: string;
  linksCount: number;
  socialsCount: number;
  views: number;
  clicks: number;
  likes: number;
  updatedAt: string;
  isPinned?: boolean;
}

const CACHE_KEY = "linkinbio:directory:v3";
const LIKED_PREFIX = "linkinbio:liked:";
const PINNED_USERNAMES = new Set(["gowtham", "gowthamraj"]);

function toPublicEntry(
  id: string,
  raw: Partial<AppData>,
  views = 0,
  clicks = 0,
  likes = 0
): PublicProfileEntry | null {
  const p = raw.profile;
  const username = String(p?.username || "").trim().toLowerCase();
  if (!username) return null;

  const displayName = String(p?.displayName || "").trim() || `@${username}`;
  const links = Array.isArray(raw.links) ? raw.links : [];
  const linksCount = links.filter((l) => l && l.type !== "header" && String(l.url || "").trim()).length;
  const socialsObj = raw.socials && typeof raw.socials === "object" ? raw.socials : {};
  const socialsCount = Object.values(socialsObj).filter((v) => typeof v === "string" && v.trim().length > 0).length;

  const theme = getTheme(raw.themeId || "minimal-light");
  const accentColor = String(p?.accentColor || "").trim() || theme.accent;
  const coverBackground = p?.customTheme?.enabled
    ? `linear-gradient(125deg, ${p.customTheme.coverColor} 0%, ${p.customTheme.coverGradientTo} 100%)`
    : theme.cover || theme.background;

  return {
    id,
    username,
    displayName,
    bio: String(p?.bio || "").trim(),
    avatar: String(p?.avatar || "").trim(),
    location: String(p?.location || "").trim(),
    website: String(p?.website || "").trim(),
    themeId: theme.id,
    accentColor,
    coverBackground,
    linksCount,
    socialsCount,
    views: Math.max(0, Number(views) || 0),
    clicks: Math.max(0, Number(clicks) || 0),
    likes: Math.max(0, Number(likes) || 0),
    updatedAt: String(raw.updatedAt || ""),
    isPinned: PINNED_USERNAMES.has(username),
  };
}

/**
 * Fetch all public LinkinBio user profiles (users/{uid}) paired with real
 * view, click & like counts from analytics/{username}. Never fabricates counts.
 */
export async function fetchPublicProfiles(): Promise<PublicProfileEntry[]> {
  const db = getFirebaseDb();
  if (!db) {
    if (typeof window === "undefined") return [];
    const local: PublicProfileEntry[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (!k || !k.startsWith("linkinbio:public:")) continue;
      try {
        const parsed = JSON.parse(window.localStorage.getItem(k) || "{}") as Partial<AppData>;
        const entry = toPublicEntry(k, parsed, 0, 0, 0);
        if (entry) local.push(entry);
      } catch {
        /* ignore malformed item */
      }
    }
    return local;
  }

  const [usersSnap, analyticsSnap] = await Promise.all([
    getDocs(collection(db, "users")),
    getDocs(collection(db, "analytics")).catch(() => null),
  ]);

  const statsMap = new Map<string, { views: number; clicks: number; likes: number }>();
  if (analyticsSnap) {
    analyticsSnap.forEach((docSnap) => {
      const d = docSnap.data() || {};
      statsMap.set(docSnap.id.toLowerCase(), {
        views: Number(d.views || 0),
        clicks: Number(d.clicks || 0),
        likes: Number(d.likes || 0),
      });
    });
  }

  const byUsername = new Map<string, PublicProfileEntry>();
  usersSnap.forEach((docSnap) => {
    const raw = docSnap.data() as Partial<AppData>;
    const uname = String(raw?.profile?.username || "").trim().toLowerCase();
    if (!uname) return;
    const st = statsMap.get(uname) ?? { views: 0, clicks: 0, likes: 0 };
    const entry = toPublicEntry(docSnap.id, raw, st.views, st.clicks, st.likes);
    if (!entry) return;

    const existing = byUsername.get(uname);
    if (!existing || entry.updatedAt > existing.updatedAt) {
      byUsername.set(uname, entry);
    }
  });

  const list = Array.from(byUsername.values()).sort(
    (a, b) =>
      Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned)) ||
      b.views - a.views ||
      b.likes - a.likes ||
      b.linksCount - a.linksCount ||
      b.updatedAt.localeCompare(a.updatedAt)
  );

  try {
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), list }));
    }
  } catch {
    /* ignore quota errors */
  }

  return list;
}

export function readCachedProfiles(): PublicProfileEntry[] | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = JSON.parse(window.sessionStorage.getItem(CACHE_KEY) || "null");
    if (raw && Array.isArray(raw.list) && Date.now() - Number(raw.at || 0) < 60_000) {
      return raw.list as PublicProfileEntry[];
    }
  } catch {
    /* ignore */
  }
  return null;
}

/** Fetch live view/click/like totals for a single public profile from analytics/{username}. */
export async function fetchProfileAnalytics(
  username: string
): Promise<{ views: number; clicks: number; likes: number } | null> {
  const db = getFirebaseDb();
  const clean = username.trim().toLowerCase();
  if (!db || !clean) return null;
  try {
    const snap = await getDoc(doc(db, "analytics", clean));
    if (!snap.exists()) return { views: 0, clicks: 0, likes: 0 };
    const d = snap.data() || {};
    return {
      views: Math.max(0, Number(d.views || 0)),
      clicks: Math.max(0, Number(d.clicks || 0)),
      likes: Math.max(0, Number(d.likes || 0)),
    };
  } catch {
    return null;
  }
}

export function hasLikedProfile(username: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(`${LIKED_PREFIX}${username.trim().toLowerCase()}`) === "1";
  } catch {
    return false;
  }
}

export async function likePublicProfile(username: string): Promise<boolean> {
  const clean = username.trim().toLowerCase();
  if (!clean || hasLikedProfile(clean)) return false;
  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(`${LIKED_PREFIX}${clean}`, "1");
    }
  } catch {
    /* ignore */
  }
  const db = getFirebaseDb();
  if (db) {
    try {
      await setDoc(doc(db, "analytics", clean), { likes: increment(1) }, { merge: true });
    } catch {
      /* keep optimistic local mark */
    }
  }
  return true;
}
