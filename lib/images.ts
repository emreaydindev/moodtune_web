export type TmdbImageSize = "w92" | "w185" | "w342" | "w500" | "w780" | "w1280" | "original";

export function tmdbImage(path: string | null | undefined, size: TmdbImageSize = "w342"): string | null {
    if (!path) return null;
    return `https://image.tmdb.org/t/p/${size}${path}`;
}

export function titleHref(type: "movie" | "tv", id: number) {
    return `/title/${type}/${id}`;
}
