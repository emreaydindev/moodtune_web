import { NextRequest, NextResponse } from "next/server";
import { getDetails } from "@/lib/tmdb";
import { badRequest, CACHE_HEADERS, errorResponse, parseMediaType } from "@/lib/apiResponse";

export async function GET(_req: NextRequest, ctx: { params: Promise<{ type: string; id: string }> }) {
    const { type: rawType, id: rawId } = await ctx.params;
    const type = parseMediaType(rawType);
    const id = Number(rawId);
    if (!type || !Number.isInteger(id) || id <= 0) return badRequest("Unknown title");
    try {
        const data = await getDetails(type, id);
        return NextResponse.json(data, { headers: CACHE_HEADERS });
    } catch (err) {
        return errorResponse(err);
    }
}
