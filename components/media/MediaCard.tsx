"use client";
import { Box, Chip, Skeleton, Typography } from "@mui/material";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import MovieOutlinedIcon from "@mui/icons-material/MovieOutlined";
import Image from "next/image";
import Link from "next/link";
import { tmdbImage, titleHref } from "@/lib/images";
import type { MediaSummary } from "@/lib/types";
import { QuickListToggle } from "./LibraryButtons";

export default function MediaCard({ media, priority = false }: { media: MediaSummary; priority?: boolean }) {
    const poster = tmdbImage(media.posterPath, "w342");
    return (
        <Box
            component={Link}
            href={titleHref(media.type, media.id)}
            sx={{
                display: "block",
                textDecoration: "none",
                color: "text.primary",
                borderRadius: 3,
                outlineOffset: 2,
                "&:hover .poster": { transform: "translateY(-4px)", boxShadow: 6 },
            }}
        >
            <Box
                className="poster"
                sx={{
                    position: "relative",
                    aspectRatio: "2 / 3",
                    borderRadius: 3,
                    overflow: "hidden",
                    bgcolor: "surfaceContainerHigh",
                    transition: "transform .2s ease, box-shadow .2s ease",
                }}
            >
                {poster ? (
                    <Image
                        src={poster}
                        alt={`${media.title} poster`}
                        fill
                        unoptimized
                        priority={priority}
                        sizes="(max-width: 640px) 45vw, 200px"
                        style={{ objectFit: "cover" }}
                    />
                ) : (
                    <Box sx={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", color: "text.secondary", p: 2, textAlign: "center" }}>
                        <MovieOutlinedIcon fontSize="large" />
                    </Box>
                )}
                <Box sx={{ position: "absolute", top: 8, right: 8 }}>
                    <QuickListToggle media={media} />
                </Box>
                <Chip
                    size="small"
                    label={media.type === "tv" ? "Series" : "Movie"}
                    sx={{ position: "absolute", bottom: 8, left: 8, bgcolor: "rgba(0,0,0,0.6)", color: "#fff", fontWeight: 600 }}
                />
            </Box>
            <Typography variant="body2" sx={{ fontWeight: 700, mt: 1 }} noWrap title={media.title}>
                {media.title}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                {media.year ?? "TBA"}
                {media.voteCount > 0 && (
                    <>
                        <span aria-hidden>·</span>
                        <StarRoundedIcon sx={{ fontSize: 14, color: "#f5c518" }} />
                        {media.rating.toFixed(1)}
                    </>
                )}
            </Typography>
        </Box>
    );
}

export function MediaCardSkeleton() {
    return (
        <Box>
            <Skeleton variant="rounded" sx={{ aspectRatio: "2 / 3", height: "auto", borderRadius: 3 }} />
            <Skeleton width="80%" sx={{ mt: 1 }} />
            <Skeleton width="40%" />
        </Box>
    );
}
