import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Avatar, Box, Chip, Stack, Typography } from "@mui/material";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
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

    return (
        <Stack spacing={4}>
            <Box sx={{ position: "relative", borderRadius: 4, overflow: "hidden", color: "#fff", bgcolor: "#111" }}>
                {backdrop && <Image src={backdrop} alt="" fill unoptimized priority sizes="100vw" style={{ objectFit: "cover", opacity: 0.45 }} />}
                <Box sx={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(0,0,0,.85) 0%, rgba(0,0,0,.4) 100%)" }} />
                <Stack direction={{ xs: "column", md: "row" }} spacing={4} sx={{ position: "relative", p: { xs: 2.5, md: 5 }, alignItems: { md: "flex-end" } }}>
                    {poster && (
                        <Box sx={{ position: "relative", width: { xs: 140, md: 220 }, aspectRatio: "2 / 3", borderRadius: 3, overflow: "hidden", flexShrink: 0, boxShadow: 8 }}>
                            <Image src={poster} alt={`${d.title} poster`} fill unoptimized sizes="220px" style={{ objectFit: "cover" }} />
                        </Box>
                    )}
                    <Stack spacing={1.5} sx={{ maxWidth: 760 }}>
                        <Typography variant="overline" sx={{ letterSpacing: 2, fontWeight: 700, opacity: 0.85 }}>
                            {d.type === "tv" ? "Series" : "Movie"}
                        </Typography>
                        <Typography variant="h3" component="h1" sx={{ fontFamily: "Sora", fontWeight: 800, fontSize: { xs: 28, md: 44 } }}>
                            {d.title}
                            {d.year && (
                                <Box component="span" sx={{ fontWeight: 400, opacity: 0.7 }}>
                                    {" "}
                                    ({d.year})
                                </Box>
                            )}
                        </Typography>
                        {d.tagline && <Typography sx={{ fontStyle: "italic", opacity: 0.85 }}>{d.tagline}</Typography>}
                        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap", alignItems: "center" }}>
                            {d.voteCount > 0 && (
                                <Chip
                                    icon={<StarRoundedIcon sx={{ color: "#f5c518 !important" }} />}
                                    label={`${d.rating.toFixed(1)} · ${d.voteCount.toLocaleString("en")} votes`}
                                    sx={{ bgcolor: "rgba(255,255,255,.15)", color: "#fff" }}
                                />
                            )}
                            {runtime && <Chip label={runtime} sx={{ bgcolor: "rgba(255,255,255,.15)", color: "#fff" }} />}
                            {d.genres.map((g) => (
                                <Chip key={g.id} label={g.name} variant="outlined" sx={{ color: "#fff", borderColor: "rgba(255,255,255,.4)" }} />
                            ))}
                        </Stack>
                        <Typography sx={{ opacity: 0.9, lineHeight: 1.7 }}>{d.overview || "No overview yet."}</Typography>
                        <Box sx={{ pt: 1, "& .MuiButton-outlined": { color: "#fff", borderColor: "rgba(255,255,255,.5)" } }}>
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
                    <Typography variant="h6" sx={{ fontWeight: 800, mb: 2 }}>
                        Cast
                    </Typography>
                    <Box sx={{ display: "grid", gridAutoFlow: "column", gridAutoColumns: "108px", gap: 2, overflowX: "auto", pb: 1 }}>
                        {d.cast.map((c) => (
                            <Stack key={c.id} spacing={1} sx={{ alignItems: "center", textAlign: "center" }}>
                                <Avatar src={tmdbImage(c.profilePath, "w185") ?? undefined} alt={c.name} sx={{ width: 84, height: 84 }}>
                                    {c.name[0]}
                                </Avatar>
                                <Typography variant="body2" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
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

            {d.similar.length > 0 && (
                <Box>
                    <Typography variant="h6" sx={{ fontWeight: 800, mb: 2 }}>
                        More like this
                    </Typography>
                    <MediaRow items={d.similar} />
                </Box>
            )}
        </Stack>
    );
}
