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

export const CONDITION_LABELS: Record<WeatherCondition, { label: string }> = {
    clear: { label: "Clear" },
    cloudy: { label: "Cloudy" },
    fog: { label: "Fog" },
    drizzle: { label: "Drizzle" },
    rain: { label: "Rain" },
    snow: { label: "Snow" },
    storm: { label: "Thunderstorm" },
};

/** Plain-words description from the exact WMO code, e.g. "Partly cloudy". */
export function describeWeather(w: Weather): string {
    switch (w.code) {
        case 0:
            return w.isDay ? "Clear" : "Clear night";
        case 1:
            return "Mostly clear";
        case 2:
            return "Partly cloudy";
        case 3:
            return "Overcast";
        case 80:
        case 81:
        case 82:
            return "Showers";
        case 85:
        case 86:
            return "Snow showers";
        default:
            return CONDITION_LABELS[w.condition].label;
    }
}

/**
 * The one place weather adds colour: a tint laid over the top pick's backdrop.
 * Values are rgb triplets so callers can set their own opacity.
 */
export function weatherTint(w: Weather | null): string {
    if (!w) return "40, 40, 46";
    if (w.condition === "clear") return w.isDay ? "176, 108, 52" : "30, 42, 82";
    if (w.condition === "cloudy") return "62, 72, 86";
    if (w.condition === "fog") return "88, 90, 94";
    if (w.condition === "drizzle" || w.condition === "rain") return "38, 64, 92";
    if (w.condition === "snow") return "96, 118, 140";
    return "52, 38, 78";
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
