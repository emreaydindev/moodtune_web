import { NextResponse } from "next/server";
import { TmdbError } from "./tmdb";
import type { ApiError, MediaType } from "./types";

export function errorResponse(err: unknown) {
    if (err instanceof TmdbError) {
        return NextResponse.json<ApiError>({ error: err.message, code: err.code }, { status: err.status });
    }
    console.error(err);
    return NextResponse.json<ApiError>({ error: "Something went wrong.", code: "tmdb_error" }, { status: 500 });
}

export function badRequest(message: string) {
    return NextResponse.json<ApiError>({ error: message, code: "bad_request" }, { status: 400 });
}

export function parseMediaType(value: string | null): MediaType | null {
    return value === "movie" || value === "tv" ? value : null;
}

export function parseIdList(value: string | null): number[] {
    if (!value) return [];
    return value
        .split(/[,|]/)
        .map((v) => Number(v))
        .filter((n) => Number.isInteger(n) && n > 0)
        .slice(0, 20);
}

export function parsePage(value: string | null): number {
    const n = Number(value ?? 1);
    return Number.isInteger(n) && n >= 1 && n <= 500 ? n : 1;
}

export const CACHE_HEADERS = { "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600" };
