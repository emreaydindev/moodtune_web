import { NextRequest, NextResponse } from "next/server";
import { getTrending } from "@/lib/tmdb";
import { CACHE_HEADERS, errorResponse, parseMediaType, parsePage } from "@/lib/apiResponse";

export async function GET(req: NextRequest) {
    const sp = req.nextUrl.searchParams;
    const type = parseMediaType(sp.get("type")) ?? "all";
    const window = sp.get("window") === "week" ? "week" : "day";
    try {
        const data = await getTrending(type, window, parsePage(sp.get("page")));
        return NextResponse.json(data, { headers: CACHE_HEADERS });
    } catch (err) {
        return errorResponse(err);
    }
}
