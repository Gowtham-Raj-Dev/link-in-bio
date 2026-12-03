"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { useAuth } from "@/lib/auth-context";
import { getFirebaseDb } from "@/lib/firebase";
import { emptyData, getOrCreateData, saveData as saveLocalData } from "@/lib/storage";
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
        if (snap.exists()) {
          const fetchedData = snap.data() as Partial<AppData>;
          const base = emptyData();
          setData({
            ...base,
            ...fetchedData,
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

    return () => unsubscribe();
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

      // Keep same-browser public cache fresh so clicking "Live" shows latest edits right away.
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
        setDoc(doc(db, "users", user.uid), next).catch((err) => {
          console.error("Failed to save profile to Firestore:", err);
        });
      } else {
        saveLocalData(user.uid, next);
      }
    },
    [user, configured]
  );

  return { data, ready, update };
}
