export type MediaType = "movie" | "tv";

/** A movie or a series, normalised from TMDB's movie and tv shapes. */
export interface MediaSummary {
    id: number;
    type: MediaType;
    title: string;
    overview: string;
    posterPath: string | null;
    backdropPath: string | null;
    rating: number;
    voteCount: number;
    year: string | null;
    genreIds: number[];
}

export interface CastMember {
    id: number;
    name: string;
    character: string;
    profilePath: string | null;
}

export interface WatchProvider {
    id: number;
    name: string;
    logoPath: string | null;
}

export interface RegionProviders {
    link?: string;
    flatrate?: WatchProvider[];
    rent?: WatchProvider[];
    buy?: WatchProvider[];
    free?: WatchProvider[];
    ads?: WatchProvider[];
}

export interface MediaDetails extends MediaSummary {
    tagline: string | null;
    genres: { id: number; name: string }[];
    runtime: number | null;
    seasons: number | null;
    status: string | null;
    cast: CastMember[];
    trailerKey: string | null;
    providers: Record<string, RegionProviders>;
    similar: MediaSummary[];
}

export interface PagedResult<T> {
    page: number;
    totalPages: number;
    results: T[];
}

export interface ApiError {
    error: string;
    code?: "missing_key" | "tmdb_error" | "bad_request";
}
