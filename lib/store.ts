"use client";
import { useSyncExternalStore } from "react";
import type { MediaSummary } from "./types";
import type { MoodId } from "./mood";

/*
 * Guest mode: everything a person sets lives in this browser's localStorage.
 * When real accounts arrive, these two objects are what gets synced.
 */

export type GenreKey = number | string;

export interface SavedLocation {
    lat: number;
    lng: number;
    label?: string;
}

export interface Preferences {
    name: string;
    email: string;
    favoriteGenres: GenreKey[];
    favoritePlatforms: number[];
    location: SavedLocation | null;
    region: string;
    lastMood: MoodId | null;
    onlyMyPlatforms: boolean;
    onboarded: boolean;
}

export type LibraryList = "watchlist" | "watched" | "favorites";

export interface LibraryEntry extends MediaSummary {
    addedAt: string;
}

export type Library = Record<LibraryList, LibraryEntry[]>;

const PREFS_KEY = "moodtune:prefs";
const LIBRARY_KEY = "moodtune:library";

export function guessRegion(): string {
    if (typeof navigator === "undefined") return "US";
    const match = /-([A-Z]{2})\b/.exec(navigator.language || "");
    return match ? match[1] : "US";
}

export const DEFAULT_PREFS: Preferences = {
    name: "",
    email: "",
    favoriteGenres: [],
    favoritePlatforms: [],
    location: null,
    region: "US",
    lastMood: null,
    onlyMyPlatforms: false,
    onboarded: false,
};

export const EMPTY_LIBRARY: Library = { watchlist: [], watched: [], favorites: [] };

/* ------------------------- tiny external store ------------------------- */

function createStore<T>(key: string, fallback: () => T, merge: (saved: unknown) => T) {
    let cache: T | null = null;
    const listeners = new Set<() => void>();

    const read = (): T => {
        if (cache) return cache;
        try {
            const raw = window.localStorage.getItem(key);
            cache = raw ? merge(JSON.parse(raw)) : fallback();
        } catch {
            cache = fallback();
        }
        return cache;
    };

    const write = (next: T) => {
        cache = next;
        try {
            window.localStorage.setItem(key, JSON.stringify(next));
        } catch {
            // Storage full or disabled: keep the in-memory copy.
        }
        listeners.forEach((l) => l());
    };

    const subscribe = (listener: () => void) => {
        listeners.add(listener);
        const onStorage = (e: StorageEvent) => {
            if (e.key === key) {
                cache = null;
                listener();
            }
        };
        window.addEventListener("storage", onStorage);
        return () => {
            listeners.delete(listener);
            window.removeEventListener("storage", onStorage);
        };
    };

    return { read, write, subscribe };
}

const prefsStore = createStore<Preferences>(
    PREFS_KEY,
    () => ({ ...DEFAULT_PREFS, region: guessRegion() }),
    (saved) => ({ ...DEFAULT_PREFS, region: guessRegion(), ...(saved as Partial<Preferences>) }),
);

const libraryStore = createStore<Library>(
    LIBRARY_KEY,
    () => ({ ...EMPTY_LIBRARY }),
    (saved) => ({ ...EMPTY_LIBRARY, ...(saved as Partial<Library>) }),
);

const serverPrefs = () => DEFAULT_PREFS;
const serverLibrary = () => EMPTY_LIBRARY;

/* -------------------------------- hooks -------------------------------- */

export function usePreferences() {
    const prefs = useSyncExternalStore(prefsStore.subscribe, prefsStore.read, serverPrefs);
    return [prefs, updatePreferences] as const;
}

export function updatePreferences(patch: Partial<Preferences>) {
    prefsStore.write({ ...prefsStore.read(), ...patch });
}

export function useLibrary() {
    return useSyncExternalStore(libraryStore.subscribe, libraryStore.read, serverLibrary);
}

/** Becomes true after hydration, so pages can avoid flashing server defaults. */
export function useHydrated() {
    return useSyncExternalStore(
        () => () => {},
        () => true,
        () => false,
    );
}

function stripToSummary(m: MediaSummary): MediaSummary {
    const { id, type, title, overview, posterPath, backdropPath, rating, voteCount, year, genreIds } = m;
    return { id, type, title, overview, posterPath, backdropPath, rating, voteCount, year, genreIds };
}

export function isInList(lib: Library, list: LibraryList, m: Pick<MediaSummary, "id" | "type">) {
    return lib[list].some((e) => e.id === m.id && e.type === m.type);
}

export function toggleInList(list: LibraryList, m: MediaSummary) {
    const lib = libraryStore.read();
    const exists = isInList(lib, list, m);
    const next: Library = { ...lib };
    next[list] = exists
        ? lib[list].filter((e) => !(e.id === m.id && e.type === m.type))
        : [{ ...stripToSummary(m), addedAt: new Date().toISOString() }, ...lib[list]];

    // Marking something watched takes it off the watchlist.
    if (list === "watched" && !exists) {
        next.watchlist = lib.watchlist.filter((e) => !(e.id === m.id && e.type === m.type));
    }
    libraryStore.write(next);
    return !exists;
}

export function exportGuestData() {
    return JSON.stringify(
        { version: 1, exportedAt: new Date().toISOString(), preferences: prefsStore.read(), library: libraryStore.read() },
        null,
        2,
    );
}

export function importGuestData(json: string) {
    const parsed = JSON.parse(json) as { preferences?: Partial<Preferences>; library?: Partial<Library> };
    if (!parsed || typeof parsed !== "object") throw new Error("Not a MoodTune export");
    if (parsed.preferences) prefsStore.write({ ...DEFAULT_PREFS, ...parsed.preferences });
    if (parsed.library) libraryStore.write({ ...EMPTY_LIBRARY, ...parsed.library });
}

export function resetGuestData() {
    prefsStore.write({ ...DEFAULT_PREFS, region: guessRegion() });
    libraryStore.write({ watchlist: [], watched: [], favorites: [] });
}
