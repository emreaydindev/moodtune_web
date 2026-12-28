"use client";
import { useEffect, useState } from "react";
import { fetchWeather, type Weather } from "./weather";
import type { SavedLocation } from "./store";

const CACHE_KEY = "moodtune:weather";
const MAX_AGE_MS = 30 * 60 * 1000;

interface Cached {
    lat: number;
    lng: number;
    weather: Weather;
}

function readCache(loc: SavedLocation): Weather | null {
    try {
        const raw = sessionStorage.getItem(CACHE_KEY);
        if (!raw) return null;
        const c = JSON.parse(raw) as Cached;
        const fresh = Date.now() - new Date(c.weather.fetchedAt).getTime() < MAX_AGE_MS;
        const same = Math.abs(c.lat - loc.lat) < 0.01 && Math.abs(c.lng - loc.lng) < 0.01;
        return fresh && same ? c.weather : null;
    } catch {
        return null;
    }
}

export function useWeather(location: SavedLocation | null) {
    const [weather, setWeather] = useState<Weather | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const lat = location?.lat;
    const lng = location?.lng;

    useEffect(() => {
        if (lat === undefined || lng === undefined) {
            /* eslint-disable react-hooks/set-state-in-effect -- reset when the location is cleared */
            setWeather(null);
            setLoading(false);
            /* eslint-enable react-hooks/set-state-in-effect */
            return;
        }
        const cached = readCache({ lat, lng });
        if (cached) {
            setWeather(cached); // eslint-disable-line react-hooks/set-state-in-effect
            return;
        }
        const controller = new AbortController();
        setLoading(true); // eslint-disable-line react-hooks/set-state-in-effect
        setError(null);
        fetchWeather(lat, lng, controller.signal)
            .then((w) => {
                setWeather(w);
                try {
                    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ lat, lng, weather: w } satisfies Cached));
                } catch {
                    /* ignore */
                }
            })
            .catch((e: unknown) => {
                if (!controller.signal.aborted) setError(e instanceof Error ? e.message : "Weather unavailable");
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });
        return () => controller.abort();
    }, [lat, lng]);

    return { weather, error, loading };
}
