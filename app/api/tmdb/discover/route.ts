import { NextRequest, NextResponse } from "next/server";
import { discover } from "@/lib/tmdb";
import { badRequest, CACHE_HEADERS, errorResponse, parseIdList, parseMediaType, parsePage } from "@/lib/apiResponse";

const SORTS = new Set(["popularity.desc", "vote_average.desc", "primary_release_date.desc", "first_air_date.desc"]);

export async function GET(req: NextRequest) {
    const sp = req.nextUrl.searchParams;
    const type = parseMediaType(sp.get("type"));
    if (!type) return badRequest("type must be movie or tv");

    const region = sp.get("region");
    const sort = sp.get("sort");
    try {
        const data = await discover({
            type,
            genreIds: parseIdList(sp.get("genres")),
            providerIds: parseIdList(sp.get("providers")),
            region: region && /^[A-Z]{2}$/.test(region) ? region : undefined,
            page: parsePage(sp.get("page")),
            sortBy: sort && SORTS.has(sort) ? sort : undefined,
        });
        return NextResponse.json(data, { headers: CACHE_HEADERS });
    } catch (err) {
        return errorResponse(err);
    }
}
