"use client";
import { Box, Button, Skeleton, Stack, Typography } from "@mui/material";
import BookmarkAddOutlinedIcon from "@mui/icons-material/BookmarkAddOutlined";
import BookmarkAddedIcon from "@mui/icons-material/BookmarkAdded";
import Image from "next/image";
import Link from "next/link";
import { tmdbImage, titleHref } from "@/lib/images";
import { genreNameFromTmdbId } from "@/lib/mood";
import { isInList, toggleInList, useLibrary } from "@/lib/store";
import type { MediaSummary } from "@/lib/types";

export function metaLine(m: MediaSummary) {
    const genres = m.genreIds
        .map((id) => genreNameFromTmdbId(id, m.type))
        .filter((g): g is string => !!g)
        .slice(0, 2);
    return [m.year, m.type === "tv" ? "Series" : "Movie", genres.join(", ") || null, m.voteCount > 0 ? `${m.rating.toFixed(1)}/10` : null]
        .filter(Boolean)
        .join("  ·  ");
}

/**
 * The large "one pick" panel. `tint` is an rgb triplet; it is the only colour
 * the chrome adds, and it comes from the weather.
 */
export default function HeroPick({
    media,
    eyebrow,
    tint = "40, 40, 46",
    onNext,
    loading = false,
}: {
    media: MediaSummary | null;
    eyebrow: string;
    tint?: string;
    onNext?: () => void;
    loading?: boolean;
}) {
    const lib = useLibrary();

    if (loading || !media) {
        return <Skeleton variant="rounded" sx={{ height: { xs: 360, md: 420 }, borderRadius: 2 }} />;
    }

    const backdrop = tmdbImage(media.backdropPath, "w1280");
    const poster = tmdbImage(media.posterPath, "w342");
    const saved = isInList(lib, "watchlist", media);

    return (
        <Box
            sx={{
                position: "relative",
                borderRadius: 2,
                overflow: "hidden",
                minHeight: { xs: 360, md: 420 },
                display: "flex",
                alignItems: "flex-end",
                color: "#F4F2EE",
                bgcolor: `rgb(${tint})`,
            }}
        >
            {backdrop && (
                <Image src={backdrop} alt="" fill unoptimized priority sizes="(max-width: 1200px) 100vw, 900px" style={{ objectFit: "cover", objectPosition: "center 20%" }} />
            )}
            <Box
                sx={{
                    position: "absolute",
                    inset: 0,
                    background: `linear-gradient(90deg, rgba(${tint},0.94) 0%, rgba(${tint},0.78) 38%, rgba(${tint},0.15) 75%), linear-gradient(0deg, rgba(10,10,12,0.55) 0%, rgba(10,10,12,0) 45%)`,
                }}
            />
            <Stack direction="row" spacing={4} sx={{ position: "relative", p: { xs: 3, md: 5 }, alignItems: "flex-end", width: "100%" }}>
                {poster && (
                    <Box sx={{ display: { xs: "none", md: "block" }, position: "relative", width: 168, aspectRatio: "2 / 3", borderRadius: 1, overflow: "hidden", flexShrink: 0 }}>
                        <Image src={poster} alt="" fill unoptimized sizes="168px" style={{ objectFit: "cover" }} />
                    </Box>
                )}
                <Box sx={{ maxWidth: 560 }}>
                    <Typography sx={{ fontSize: 13, opacity: 0.8, mb: 1 }}>{eyebrow}</Typography>
                    <Typography variant="h3" component="h2" sx={{ fontSize: { xs: 28, md: 40 }, mb: 1 }}>
                        {media.title}
                    </Typography>
                    <Typography sx={{ fontSize: 13, opacity: 0.75, mb: 1.5 }}>{metaLine(media)}</Typography>
                    <Typography
                        sx={{
                            fontSize: 15,
                            lineHeight: 1.6,
                            opacity: 0.88,
                            display: "-webkit-box",
                            WebkitLineClamp: 3,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                            mb: 2.5,
                        }}
                    >
                        {media.overview}
                    </Typography>
                    <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
                        <Button
                            variant="contained"
                            component={Link}
                            href={titleHref(media.type, media.id)}
                            sx={{ bgcolor: "#F4F2EE", color: "#141416", "&:hover": { bgcolor: "#fff" } }}
                        >
                            See details
                        </Button>
                        {onNext && (
                            <Button onClick={onNext} sx={{ color: "inherit", bgcolor: "rgba(255,255,255,0.12)", "&:hover": { bgcolor: "rgba(255,255,255,0.2)" } }}>
                                Next pick
                            </Button>
                        )}
                        <Button
                            onClick={() => toggleInList("watchlist", media)}
                            aria-pressed={saved}
                            startIcon={saved ? <BookmarkAddedIcon /> : <BookmarkAddOutlinedIcon />}
                            sx={{ color: "inherit", "&:hover": { bgcolor: "rgba(255,255,255,0.08)" } }}
                        >
                            {saved ? "Saved" : "Save"}
                        </Button>
                    </Stack>
                </Box>
            </Stack>
        </Box>
    );
}
