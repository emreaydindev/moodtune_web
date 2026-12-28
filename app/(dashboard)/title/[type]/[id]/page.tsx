import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Avatar, Box, Stack, Typography } from "@mui/material";
import Image from "next/image";
import LibraryButtons from "@/components/media/LibraryButtons";
import WhereToWatch from "@/components/media/WhereToWatch";
import Trailer from "@/components/media/Trailer";
import { MediaRow } from "@/components/media/MediaGrid";
import ApiErrorNotice from "@/components/media/ApiErrorNotice";
import { getDetails, TmdbError } from "@/lib/tmdb";
import { tmdbImage } from "@/lib/images";
import type { MediaDetails, MediaSummary, MediaType } from "@/lib/types";

type Props = { params: Promise<{ type: string; id: string }> };

type Loaded = { details: MediaDetails } | { error: TmdbError };

const load = cache(async (rawType: string, rawId: string): Promise<Loaded | null> => {
    const id = Number(rawId);
    if ((rawType !== "movie" && rawType !== "tv") || !Number.isInteger(id) || id <= 0) return null;
    try {
        return { details: await getDetails(rawType as MediaType, id) };
    } catch (err) {
        if (err instanceof TmdbError && err.status === 404) return null;
        if (err instanceof TmdbError) return { error: err };
        throw err;
    }
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { type, id } = await params;
    const loaded = await load(type, id);
    if (!loaded || "error" in loaded) return { title: "Title" };
    const d = loaded.details;
    const image = tmdbImage(d.backdropPath ?? d.posterPath, "w1280");
    const title = d.year ? `${d.title} (${d.year})` : d.title;
    return {
        title,
        description: d.overview.slice(0, 160),
        openGraph: { title: `${title} | MoodTune`, description: d.overview.slice(0, 200), images: image ? [image] : undefined },
    };
}

function formatRuntime(d: MediaDetails) {
    if (d.type === "tv") return d.seasons ? `${d.seasons} season${d.seasons === 1 ? "" : "s"}` : null;
    if (!d.runtime) return null;
    const h = Math.floor(d.runtime / 60);
    const m = d.runtime % 60;
    return h ? `${h}h ${m}m` : `${m}m`;
}

export default async function Page({ params }: Props) {
    const { type, id } = await params;
    const loaded = await load(type, id);
    if (!loaded) notFound();
    if ("error" in loaded) return <ApiErrorNotice error={{ error: loaded.error.message, code: loaded.error.code }} />;

    const d = loaded.details;
    const summary: MediaSummary = {
        id: d.id,
        type: d.type,
        title: d.title,
        overview: d.overview,
        posterPath: d.posterPath,
        backdropPath: d.backdropPath,
        rating: d.rating,
        voteCount: d.voteCount,
        year: d.year,
        genreIds: d.genreIds,
    };
    const backdrop = tmdbImage(d.backdropPath, "w1280");
    const poster = tmdbImage(d.posterPath, "w500");
    const runtime = formatRuntime(d);

    const meta = [
        d.year,
        d.type === "tv" ? "Series" : "Movie",
        runtime,
        d.genres.slice(0, 3).map((g) => g.name).join(", ") || null,
        d.voteCount > 0 ? `${d.rating.toFixed(1)}/10 from ${d.voteCount.toLocaleString("en")} votes` : null,
    ].filter(Boolean);

    return (
        <Stack spacing={6} sx={{ pt: 2 }}>
            <Box sx={{ position: "relative", borderRadius: 2, overflow: "hidden", color: "#F4F2EE", bgcolor: "#141416" }}>
                {backdrop && <Image src={backdrop} alt="" fill unoptimized priority sizes="100vw" style={{ objectFit: "cover", objectPosition: "center 20%" }} />}
                <Box sx={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(14,14,16,.95) 0%, rgba(14,14,16,.82) 45%, rgba(14,14,16,.35) 100%)" }} />
                <Stack direction={{ xs: "column", md: "row" }} spacing={5} sx={{ position: "relative", p: { xs: 3, md: 6 }, alignItems: { md: "flex-end" } }}>
                    {poster && (
                        <Box sx={{ position: "relative", width: { xs: 120, md: 200 }, aspectRatio: "2 / 3", borderRadius: 1, overflow: "hidden", flexShrink: 0 }}>
                            <Image src={poster} alt={`${d.title} poster`} fill unoptimized sizes="200px" style={{ objectFit: "cover" }} />
                        </Box>
                    )}
                    <Stack spacing={1.5} sx={{ maxWidth: 720 }}>
                        <Typography variant="h3" component="h1" sx={{ fontSize: { xs: 30, md: 44 } }}>
                            {d.title}
                        </Typography>
                        <Typography sx={{ fontSize: 14, opacity: 0.75 }}>{meta.join("  ·  ")}</Typography>
                        {d.tagline && <Typography sx={{ opacity: 0.85 }}>{d.tagline}</Typography>}
                        <Typography sx={{ opacity: 0.88, lineHeight: 1.7, fontSize: 15 }}>{d.overview || "No overview yet."}</Typography>
                        <Box sx={{ pt: 1.5, "& .MuiButton-containedPrimary": { bgcolor: "#F4F2EE", color: "#141416", "&:hover": { bgcolor: "#fff" } }, "& .MuiButton-colorInherit": { color: "#F4F2EE" } }}>
                            <LibraryButtons media={summary} />
                        </Box>
                    </Stack>
                </Stack>
            </Box>

            <Box sx={{ display: "grid", gap: 4, gridTemplateColumns: { xs: "1fr", lg: d.trailerKey ? "3fr 2fr" : "1fr" } }}>
                {d.trailerKey && <Trailer videoKey={d.trailerKey} title={d.title} />}
                <WhereToWatch providers={d.providers} />
            </Box>

            {d.cast.length > 0 && (
                <Box>
                    <Typography variant="h6" component="h2" sx={{ mb: 2 }}>
                        Cast
                    </Typography>
                    <Box className="scroll-row" sx={{ display: "grid", gridAutoFlow: "column", gridAutoColumns: "104px", gap: 2, overflowX: "auto" }}>
                        {d.cast.map((c) => (
                            <Stack key={c.id} spacing={0.75}>
                                <Avatar variant="rounded" src={tmdbImage(c.profilePath, "w185") ?? undefined} alt={c.name} sx={{ width: 104, height: 130, borderRadius: 1, bgcolor: "surfaceContainerHigh", color: "text.secondary" }}>
                                    {c.name[0]}
                                </Avatar>
                                <Typography variant="body2" sx={{ fontWeight: 500, lineHeight: 1.25 }}>
                                    {c.name}
                                </Typography>
                                <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.2 }}>
                                    {c.character}
                                </Typography>
                            </Stack>
                        ))}
                    </Box>
                </Box>
            )}

            <MediaRow title="More like this" items={d.similar} />
        </Stack>
    );
}
