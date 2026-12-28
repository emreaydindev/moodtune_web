import type {
    CastMember,
    MediaDetails,
    MediaSummary,
    MediaType,
    PagedResult,
    RegionProviders,
    WatchProvider,
} from "./types";

// TMDB_API_BASE only exists so tests can point at a local stub.
const TMDB_BASE = process.env.TMDB_API_BASE || "https://api.themoviedb.org/3";

export class TmdbError extends Error {
    constructor(
        message: string,
        public status: number,
        public code: "missing_key" | "tmdb_error" = "tmdb_error",
    ) {
        super(message);
    }
}

type Params = Record<string, string | number | boolean | undefined | null>;

/**
 * Calls TMDB from the server so the key never reaches the browser.
 * TMDB_API_KEY can be either the short v3 "API key" or the long v4 "read access token".
 */
async function tmdbFetch<T>(path: string, params: Params = {}, revalidate = 3600): Promise<T> {
    const key = process.env.TMDB_API_KEY;
    if (!key) {
        throw new TmdbError("TMDB_API_KEY is not set. Add it to .env.local (see README).", 503, "missing_key");
    }

    const url = new URL(TMDB_BASE + path);
    for (const [k, v] of Object.entries(params)) {
        if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
    }

    const headers: HeadersInit = { accept: "application/json" };
    const isBearer = key.length > 40;
    if (isBearer) headers.Authorization = `Bearer ${key}`;
    else url.searchParams.set("api_key", key);

    const res = await fetch(url, { headers, next: { revalidate } });
    if (!res.ok) {
        throw new TmdbError(`TMDB responded with ${res.status}`, res.status === 404 ? 404 : 502);
    }
    return res.json() as Promise<T>;
}

/* ----------------------------- normalisers ----------------------------- */

interface RawMedia {
    id: number;
    media_type?: string;
    title?: string;
    name?: string;
    overview?: string;
    poster_path?: string | null;
    backdrop_path?: string | null;
    vote_average?: number;
    vote_count?: number;
    release_date?: string;
    first_air_date?: string;
    genre_ids?: number[];
    genres?: { id: number; name: string }[];
}

interface RawPaged {
    page: number;
    total_pages: number;
    results: RawMedia[];
}

export function normaliseMedia(raw: RawMedia, fallbackType?: MediaType): MediaSummary | null {
    const type = (raw.media_type ?? fallbackType) as MediaType | undefined;
    if (type !== "movie" && type !== "tv") return null;
    const date = type === "movie" ? raw.release_date : raw.first_air_date;
    return {
        id: raw.id,
        type,
        title: (type === "movie" ? raw.title : raw.name) ?? raw.title ?? raw.name ?? "Untitled",
        overview: raw.overview ?? "",
        posterPath: raw.poster_path ?? null,
        backdropPath: raw.backdrop_path ?? null,
        rating: Math.round((raw.vote_average ?? 0) * 10) / 10,
        voteCount: raw.vote_count ?? 0,
        year: date ? date.slice(0, 4) : null,
        genreIds: raw.genre_ids ?? raw.genres?.map((g) => g.id) ?? [],
    };
}

function normalisePaged(raw: RawPaged, fallbackType?: MediaType): PagedResult<MediaSummary> {
    return {
        page: raw.page,
        // TMDB refuses pages above 500.
        totalPages: Math.min(raw.total_pages, 500),
        results: raw.results
            .map((r) => normaliseMedia(r, fallbackType))
            .filter((m): m is MediaSummary => m !== null),
    };
}

/* ------------------------------- queries ------------------------------- */

export async function getTrending(
    type: MediaType | "all",
    window: "day" | "week",
    page = 1,
): Promise<PagedResult<MediaSummary>> {
    const raw = await tmdbFetch<RawPaged>(`/trending/${type}/${window}`, { page });
    return normalisePaged(raw, type === "all" ? undefined : type);
}

export interface DiscoverOptions {
    type: MediaType;
    genreIds?: number[];
    providerIds?: number[];
    region?: string;
    page?: number;
    sortBy?: string;
    minVotes?: number;
}

export async function discover(opts: DiscoverOptions): Promise<PagedResult<MediaSummary>> {
    const { type, genreIds = [], providerIds = [], region, page = 1 } = opts;
    const raw = await tmdbFetch<RawPaged>(`/discover/${type}`, {
        page,
        sort_by: opts.sortBy ?? "popularity.desc",
        // "|" means OR in TMDB filters, so any of the mood's genres can match.
        with_genres: genreIds.length ? genreIds.join("|") : undefined,
        with_watch_providers: providerIds.length && region ? providerIds.join("|") : undefined,
        watch_region: providerIds.length && region ? region : undefined,
        "vote_count.gte": opts.minVotes ?? 150,
        include_adult: false,
    });
    return normalisePaged(raw, type);
}

export async function search(query: string, page = 1): Promise<PagedResult<MediaSummary>> {
    const raw = await tmdbFetch<RawPaged>(`/search/multi`, { query, page, include_adult: false }, 600);
    return normalisePaged(raw);
}

interface RawProvider {
    provider_id: number;
    provider_name: string;
    logo_path: string | null;
}

interface RawDetails extends RawMedia {
    tagline?: string;
    runtime?: number;
    episode_run_time?: number[];
    number_of_seasons?: number;
    status?: string;
    credits?: { cast: { id: number; name: string; character: string; profile_path: string | null }[] };
    videos?: { results: { key: string; site: string; type: string; official?: boolean }[] };
    "watch/providers"?: {
        results: Record<
            string,
            { link?: string } & Partial<Record<"flatrate" | "rent" | "buy" | "free" | "ads", RawProvider[]>>
        >;
    };
    similar?: RawPaged;
    recommendations?: RawPaged;
}

const PROVIDER_KINDS = ["flatrate", "rent", "buy", "free", "ads"] as const;

export async function getDetails(type: MediaType, id: number): Promise<MediaDetails> {
    const raw = await tmdbFetch<RawDetails>(`/${type}/${id}`, {
        append_to_response: "credits,videos,watch/providers,recommendations,similar",
    });
    const base = normaliseMedia(raw, type)!;

    const cast: CastMember[] = (raw.credits?.cast ?? []).slice(0, 12).map((c) => ({
        id: c.id,
        name: c.name,
        character: c.character,
        profilePath: c.profile_path,
    }));

    const videos = (raw.videos?.results ?? []).filter((v) => v.site === "YouTube");
    const trailer =
        videos.find((v) => v.type === "Trailer" && v.official) ??
        videos.find((v) => v.type === "Trailer") ??
        videos.find((v) => v.type === "Teaser") ??
        null;

    const providers: Record<string, RegionProviders> = {};
    for (const [region, entry] of Object.entries(raw["watch/providers"]?.results ?? {})) {
        const out: RegionProviders = { link: entry.link };
        for (const kind of PROVIDER_KINDS) {
            const list = entry[kind];
            if (list?.length) {
                out[kind] = list.map(
                    (p): WatchProvider => ({ id: p.provider_id, name: p.provider_name, logoPath: p.logo_path }),
                );
            }
        }
        providers[region] = out;
    }

    // Recommendations are usually better than "similar"; fall back when TMDB has none.
    const related = raw.recommendations?.results?.length ? raw.recommendations : raw.similar;

    return {
        ...base,
        tagline: raw.tagline || null,
        genres: raw.genres ?? [],
        runtime: type === "movie" ? raw.runtime ?? null : raw.episode_run_time?.[0] ?? null,
        seasons: type === "tv" ? raw.number_of_seasons ?? null : null,
        status: raw.status ?? null,
        cast,
        trailerKey: trailer?.key ?? null,
        providers,
        similar: related ? normalisePaged(related, type).results.slice(0, 12) : [],
    };
}
