"use client";
import { Box, Skeleton, Typography } from "@mui/material";
import Image from "next/image";
import Link from "next/link";
import { tmdbImage, titleHref } from "@/lib/images";
import type { MediaSummary } from "@/lib/types";
import { QuickListToggle } from "./LibraryButtons";

/** Poster, title and year. The save button appears on hover (always on touch screens). */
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
                "& .save": { opacity: 0, transition: "opacity .15s ease" },
                "&:hover .save, &:focus-visible .save, & .save:focus-within": { opacity: 1 },
                "@media (hover: none)": { "& .save": { opacity: 1 } },
                "&:hover .poster img": { filter: "brightness(1.08)" },
            }}
        >
            <Box
                className="poster"
                sx={{ position: "relative", aspectRatio: "2 / 3", borderRadius: 1, overflow: "hidden", bgcolor: "surfaceContainerHigh" }}
            >
                {poster ? (
                    <Image
                        src={poster}
                        alt={`${media.title} poster`}
                        fill
                        unoptimized
                        priority={priority}
                        sizes="(max-width: 640px) 45vw, 180px"
                        style={{ objectFit: "cover", transition: "filter .2s ease" }}
                    />
                ) : (
                    <Box sx={{ position: "absolute", inset: 0, display: "flex", alignItems: "flex-end", p: 1.5 }}>
                        <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                            {media.title}
                        </Typography>
                    </Box>
                )}
                <Box className="save" sx={{ position: "absolute", top: 6, right: 6 }}>
                    <QuickListToggle media={media} />
                </Box>
            </Box>
            <Typography variant="body2" sx={{ fontWeight: 500, mt: 1, lineHeight: 1.3 }} noWrap title={media.title}>
                {media.title}
            </Typography>
            <Typography variant="caption" color="text.secondary">
                {media.year ?? "Coming soon"}
            </Typography>
        </Box>
    );
}

export function MediaCardSkeleton() {
    return (
        <Box>
            <Skeleton variant="rounded" sx={{ aspectRatio: "2 / 3", height: "auto", borderRadius: 1 }} />
            <Skeleton width="75%" sx={{ mt: 1 }} />
            <Skeleton width="30%" />
        </Box>
    );
}
