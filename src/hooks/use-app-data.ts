"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { useAuth } from "@/lib/auth-context";
import { getFirebaseDb } from "@/lib/firebase";
import { emptyData, getOrCreateData, saveData as saveLocalData } from "@/lib/storage";
import { pickRandomThemeId, THEMES } from "@/lib/themes";
import type { AppData } from "@/lib/types";

/** Recursively strip `undefined` properties so Firestore `setDoc` never rejects partial/reset updates. */
function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return value;
}

export function useAppData() {
  const { user, configured } = useAuth();
  const [data, setData] = useState<AppData | null>(null);
  const [ready, setReady] = useState(false);
  const dataRef = useRef<AppData | null>(null);
  const writeTimerRef = useRef<number | null>(null);
  const isWritingRef = useRef(false);

  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  useEffect(() => {
    if (!user) {
      setData(null);
      setReady(true);
      return;
    }

    const db = getFirebaseDb();
    if (!db || !configured) {
      const loaded = getOrCreateData(
        user.uid,
        user.displayName ?? "",
        user.photoURL ?? ""
      );
      setData(loaded);
      setReady(true);
      return;
    }

    const docRef = doc(db, "users", user.uid);
    const unsubscribe = onSnapshot(
      docRef,
      (snap) => {
        // Ignore intermediate stale snapshots while local coalesced writes are in flight.
        if (isWritingRef.current && snap.metadata.hasPendingWrites === false) return;

        if (snap.exists()) {
          const fetchedData = snap.data() as Partial<AppData>;
          const base = emptyData();
          const validTheme =
            fetchedData.themeId && THEMES.some((t) => t.id === fetchedData.themeId)
              ? fetchedData.themeId
              : pickRandomThemeId();
          setData({
            ...base,
            ...fetchedData,
            themeId: validTheme,
            profile: { ...base.profile, ...fetchedData.profile },
            settings: { ...base.settings, ...fetchedData.settings },
            links: fetchedData.links ?? base.links,
            socials: fetchedData.socials ?? base.socials,
          });
        } else {
          const initial = stripUndefined(
            emptyData(user.displayName ?? "", user.photoURL ?? "")
          );
          setDoc(docRef, initial).catch(console.error);
          setData(initial);
        }
        setReady(true);
      },
      (err) => {
        console.error("Firestore sync error:", err);
        setReady(true);
      }
    );

    return () => {
      unsubscribe();
      if (writeTimerRef.current) window.clearTimeout(writeTimerRef.current);
    };
  }, [user, configured]);

  const update = useCallback(
    (updater: (prev: AppData) => AppData) => {
      const current = dataRef.current;
      if (!user || !current) return;
      const next = stripUndefined<AppData>({
        ...updater(current),
        updatedAt: new Date().toISOString(),
      });

      dataRef.current = next;
      setData(next);

      if (next.profile.username) {
        try {
          window.localStorage.setItem(
            `linkinbio:public:${next.profile.username.toLowerCase()}`,
            JSON.stringify(next)
          );
        } catch {
          // ignore storage quota errors
        }
      }

      const db = getFirebaseDb();
      if (db && configured) {
        isWritingRef.current = true;
        if (writeTimerRef.current) window.clearTimeout(writeTimerRef.current);
        writeTimerRef.current = window.setTimeout(() => {
          const latest = dataRef.current;
          if (!latest) {
            isWritingRef.current = false;
            return;
          }
          setDoc(doc(db, "users", user.uid), latest)
            .catch((err) => {
              console.error("Failed to save profile to Firestore:", err);
            })
            .finally(() => {
              isWritingRef.current = false;
            });
        }, 140);
      } else {
        saveLocalData(user.uid, next);
      }
    },
    [user, configured]
  );

  return { data, ready, update };
}
