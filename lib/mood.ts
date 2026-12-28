import { GENRES } from "@/common/genre_data";
import type { MediaType } from "./types";
import type { Weather, WeatherCondition } from "./weather";

/*
 * The mood engine: mood + weather + time of day + the person's favourite genres
 * become a weighted list of genres, and the top ones drive TMDB's discover search.
 * Keys are the ids used in common/genre_data.ts, so "action-hybrid" covers both
 * the movie genre (28) and the series genre (10759).
 */

export type MoodId = "happy" | "cozy" | "sad" | "excited" | "romantic" | "thrill" | "curious" | "adventurous";

export interface Mood {
    id: MoodId;
    label: string;
    blurb: string;
    weights: Record<string, number>;
}

export const MOODS: Mood[] = [
    {
        id: "happy",
        label: "Light",
        blurb: "Easy, funny, nothing heavy",
        weights: { "35": 3, "10751": 1.5, "16": 1.5, "10402": 1.5, "action-hybrid": 1 },
    },
    {
        id: "cozy",
        label: "Calm",
        blurb: "Gentle and warm",
        weights: { "10751": 2.5, "16": 2, "10749": 1.5, "35": 1.5, "9648": 1 },
    },
    {
        id: "sad",
        label: "Low",
        blurb: "Something that understands, or lifts you",
        weights: { "18": 3, "35": 1.5, "16": 1.5, "10402": 1, "10749": 1 },
    },
    {
        id: "excited",
        label: "Energetic",
        blurb: "Fast and loud",
        weights: { "action-hybrid": 3, "sci-fi-hybrid": 2, "53": 1.5, "80": 1 },
    },
    {
        id: "romantic",
        label: "Romantic",
        blurb: "Love stories",
        weights: { "10749": 3, "35": 1.5, "18": 1.5, "10402": 1 },
    },
    {
        id: "thrill",
        label: "Tense",
        blurb: "Scares and twists",
        weights: { "27": 3, "53": 2.5, "9648": 2, "80": 1 },
    },
    {
        id: "curious",
        label: "Curious",
        blurb: "Real stories and big ideas",
        weights: { "99": 3, "9648": 1.5, "war-hybrid": 1.5, "sci-fi-hybrid": 1.5, "18": 1 },
    },
    {
        id: "adventurous",
        label: "Adventurous",
        blurb: "Somewhere far away",
        weights: { "action-hybrid": 2.5, "sci-fi-hybrid": 2.5, "37": 1, "16": 1, "10751": 1 },
    },
];

const WEATHER_WEIGHTS: Record<WeatherCondition, Record<string, number>> = {
    clear: { "35": 1, "action-hybrid": 1, "10751": 0.5, "10402": 0.5 },
    cloudy: { "18": 0.5, "9648": 0.5, "sci-fi-hybrid": 0.5 },
    fog: { "9648": 1.5, "27": 1, "53": 1 },
    drizzle: { "10749": 1, "18": 1, "9648": 0.5 },
    rain: { "18": 1, "9648": 1.5, "80": 1, "10749": 1 },
    snow: { "10751": 1.5, "16": 1.5, "sci-fi-hybrid": 1 },
    storm: { "53": 1.5, "27": 1.5, "9648": 1 },
};

const NIGHT_WEIGHTS: Record<string, number> = { "53": 0.75, "27": 0.75, "9648": 0.5, "80": 0.5 };

export function getMood(id: MoodId | null | undefined): Mood | undefined {
    return MOODS.find((m) => m.id === id);
}

export function genreName(key: string | number): string {
    return GENRES.find((g) => String(g.id) === String(key))?.name ?? String(key);
}

/** TMDB genre id for a genre key, for movies or for series (null if TMDB has no such genre for that type). */
export function tmdbGenreId(key: string | number, type: MediaType): number | null {
    const g = GENRES.find((x) => String(x.id) === String(key));
    if (!g) return null;
    return (type === "movie" ? g.movie_id : g.tv_id) ?? null;
}

/** Reverse lookup used to show genre names on cards. */
export function genreNameFromTmdbId(id: number, type: MediaType): string | null {
    const g = GENRES.find((x) => (type === "movie" ? x.movie_id : x.tv_id) === id);
    return g?.name ?? null;
}

export interface RecommendationInput {
    mood: MoodId | null;
    weather: Weather | null;
    favoriteGenres: (string | number)[];
    hour?: number;
}

export interface Recommendation {
    /** Genre keys, best first, with their score. */
    ranked: { key: string; score: number }[];
    topKeys: string[];
    /** e.g. "for a rainy night and a calm mood"; empty when there is nothing to go on. */
    reason: string;
}

export function recommend(input: RecommendationInput, take = 3): Recommendation {
    const scores = new Map<string, number>();
    const add = (weights: Record<string, number>, factor = 1) => {
        for (const [k, w] of Object.entries(weights)) scores.set(k, (scores.get(k) ?? 0) + w * factor);
    };

    const mood = getMood(input.mood);
    if (mood) add(mood.weights, 1);
    if (input.weather) add(WEATHER_WEIGHTS[input.weather.condition], 1);

    const hour = input.hour ?? new Date().getHours();
    const isNight = input.weather ? !input.weather.isDay : hour >= 21 || hour < 6;
    if (isNight) add(NIGHT_WEIGHTS, 1);

    // Favourites nudge the result without overriding the mood.
    for (const key of input.favoriteGenres) {
        const k = String(key);
        scores.set(k, (scores.get(k) ?? 0) + (mood ? 0.75 : 2));
    }

    const ranked = [...scores.entries()]
        .map(([key, score]) => ({ key, score }))
        .sort((a, b) => b.score - a.score);
    const topKeys = ranked.slice(0, take).map((r) => r.key);

    // Reads after "Tonight's pick": "for a rainy night and a calm mood".
    const parts: string[] = [];
    if (input.weather) parts.push(weatherMoment(input.weather, hour));
    if (mood) parts.push(`a ${mood.label.toLowerCase()} mood`);
    else if (input.favoriteGenres.length) parts.push("your favourite genres");
    const reason = parts.length ? `for ${parts.join(" and ")}` : "";

    return { ranked, topKeys, reason };
}

export function genreIdsFor(keys: string[], type: MediaType): number[] {
    const ids = keys.map((k) => tmdbGenreId(k, type)).filter((n): n is number => n !== null);
    return [...new Set(ids)];
}

/** "a rainy evening", "a clear night": used in row titles. */
export function weatherMoment(weather: Weather | null, hour = new Date().getHours()): string {
    const night = weather ? !weather.isDay : hour >= 21 || hour < 6;
    const part = night ? "night" : timeOfDay(hour);
    if (!weather) return part === "night" ? "a late night" : `this ${part}`;
    const word = conditionWord(weather.condition);
    return `${/^[aeiou]/.test(word) ? "an" : "a"} ${word} ${part}`;
}

/** Genres for one signal alone, used to build the "for the weather" and "for your mood" rows. */
export function topGenresFor(input: RecommendationInput, take = 3): string[] {
    return recommend(input, take).topKeys;
}

function conditionWord(c: WeatherCondition) {
    return { clear: "clear", cloudy: "cloudy", fog: "foggy", drizzle: "drizzly", rain: "rainy", snow: "snowy", storm: "stormy" }[c];
}

function timeOfDay(hour: number) {
    if (hour < 12) return "morning";
    if (hour < 17) return "afternoon";
    return "evening";
}

export function greeting(hour = new Date().getHours()) {
    if (hour < 5) return "Up late";
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
}
