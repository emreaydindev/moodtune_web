/*
 * Weather from Open-Meteo (https://open-meteo.com): free, no API key, CORS-friendly.
 */

export type WeatherCondition = "clear" | "cloudy" | "fog" | "drizzle" | "rain" | "snow" | "storm";

export interface Weather {
    condition: WeatherCondition;
    temperature: number;
    isDay: boolean;
    windSpeed: number;
    code: number;
    fetchedAt: string;
}

/** WMO weather interpretation codes, grouped into the conditions MoodTune cares about. */
export function conditionFromCode(code: number): WeatherCondition {
    if (code === 0 || code === 1) return "clear";
    if (code === 2 || code === 3) return "cloudy";
    if (code === 45 || code === 48) return "fog";
    if (code >= 51 && code <= 57) return "drizzle";
    if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return "rain";
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
    if (code >= 95) return "storm";
    return "cloudy";
}

export const CONDITION_LABELS: Record<WeatherCondition, { label: string; emoji: string }> = {
    clear: { label: "Clear", emoji: "☀️" },
    cloudy: { label: "Cloudy", emoji: "☁️" },
    fog: { label: "Foggy", emoji: "🌫️" },
    drizzle: { label: "Drizzle", emoji: "🌦️" },
    rain: { label: "Rainy", emoji: "🌧️" },
    snow: { label: "Snowy", emoji: "❄️" },
    storm: { label: "Stormy", emoji: "⛈️" },
};

export function conditionEmoji(w: Weather) {
    if (w.condition === "clear" && !w.isDay) return "🌙";
    return CONDITION_LABELS[w.condition].emoji;
}

export async function fetchWeather(lat: number, lng: number, signal?: AbortSignal): Promise<Weather> {
    const url = new URL("https://api.open-meteo.com/v1/forecast");
    url.searchParams.set("latitude", lat.toFixed(3));
    url.searchParams.set("longitude", lng.toFixed(3));
    url.searchParams.set("current", "temperature_2m,weather_code,is_day,wind_speed_10m");
    url.searchParams.set("timezone", "auto");

    const res = await fetch(url, { signal });
    if (!res.ok) throw new Error(`Weather request failed (${res.status})`);
    const body = (await res.json()) as {
        current: { temperature_2m: number; weather_code: number; is_day: number; wind_speed_10m: number };
    };
    const c = body.current;
    return {
        condition: conditionFromCode(c.weather_code),
        temperature: Math.round(c.temperature_2m),
        isDay: c.is_day === 1,
        windSpeed: Math.round(c.wind_speed_10m),
        code: c.weather_code,
        fetchedAt: new Date().toISOString(),
    };
}

export interface PlaceResult {
    id: number;
    name: string;
    country: string;
    countryCode: string;
    admin1?: string;
    lat: number;
    lng: number;
}

/** City search for people who don't want to share their exact location. */
export async function searchPlaces(query: string, signal?: AbortSignal): Promise<PlaceResult[]> {
    const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
    url.searchParams.set("name", query);
    url.searchParams.set("count", "6");
    url.searchParams.set("format", "json");
    const res = await fetch(url, { signal });
    if (!res.ok) return [];
    const body = (await res.json()) as {
        results?: { id: number; name: string; country: string; country_code: string; admin1?: string; latitude: number; longitude: number }[];
    };
    return (body.results ?? []).map((r) => ({
        id: r.id,
        name: r.name,
        country: r.country,
        countryCode: r.country_code,
        admin1: r.admin1,
        lat: r.latitude,
        lng: r.longitude,
    }));
}
