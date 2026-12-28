import { NextRequest, NextResponse } from "next/server";
import { search } from "@/lib/tmdb";
import { badRequest, CACHE_HEADERS, errorResponse, parsePage } from "@/lib/apiResponse";

export async function GET(req: NextRequest) {
    const sp = req.nextUrl.searchParams;
    const query = (sp.get("q") ?? "").trim().slice(0, 100);
    if (!query) return badRequest("q is required");
    try {
        const data = await search(query, parsePage(sp.get("page")));
        return NextResponse.json(data, { headers: CACHE_HEADERS });
    } catch (err) {
        return errorResponse(err);
    }
}
