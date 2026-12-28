"use client";
import { Box, IconButton, Stack, Typography } from "@mui/material";
import ChevronLeftRoundedIcon from "@mui/icons-material/ChevronLeftRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import { useRef } from "react";
import type { ApiError, MediaSummary } from "@/lib/types";
import MediaCard, { MediaCardSkeleton } from "./MediaCard";
import ApiErrorNotice from "./ApiErrorNotice";

export const gridSx = {
    display: "grid",
    columnGap: { xs: 1.5, sm: 2 },
    rowGap: { xs: 2.5, sm: 3.5 },
    gridTemplateColumns: {
        xs: "repeat(2, minmax(0, 1fr))",
        sm: "repeat(auto-fill, minmax(150px, 1fr))",
        lg: "repeat(auto-fill, minmax(168px, 1fr))",
    },
} as const;

export default function MediaGrid({
    items,
    loading = false,
    error = null,
    empty = "Nothing here yet.",
    skeletons = 12,
}: {
    items: MediaSummary[];
    loading?: boolean;
    error?: ApiError | null;
    empty?: React.ReactNode;
    skeletons?: number;
}) {
    if (error && !items.length) return <ApiErrorNotice error={error} />;

    if (!loading && !items.length) {
        return (
            <Box sx={{ py: 8, color: "text.secondary" }}>
                {typeof empty === "string" ? <Typography>{empty}</Typography> : empty}
            </Box>
        );
    }

    return (
        <Box sx={gridSx}>
            {items.map((m, i) => (
                <MediaCard key={`${m.type}-${m.id}`} media={m} priority={i < 4} />
            ))}
            {loading && Array.from({ length: skeletons }).map((_, i) => <MediaCardSkeleton key={`s${i}`} />)}
        </Box>
    );
}

/** A titled, horizontally scrolling row of posters with arrow buttons on wide screens. */
export function MediaRow({
    items,
    title,
    subtitle,
    loading = false,
    action,
}: {
    items: MediaSummary[];
    title?: string;
    subtitle?: string;
    loading?: boolean;
    action?: React.ReactNode;
}) {
    const ref = useRef<HTMLDivElement>(null);
    const scroll = (dir: 1 | -1) => {
        const el = ref.current;
        if (el) el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
    };

    if (!loading && !items.length) return null;

    return (
        <Box component="section">
            {title && (
                <Stack direction="row" sx={{ alignItems: "flex-end", justifyContent: "space-between", mb: 1.5, gap: 2 }}>
                    <Box sx={{ minWidth: 0 }}>
                        <Typography variant="h6" component="h2">
                            {title}
                        </Typography>
                        {subtitle && (
                            <Typography variant="body2" color="text.secondary" noWrap>
                                {subtitle}
                            </Typography>
                        )}
                    </Box>
                    <Stack direction="row" spacing={0.5} sx={{ alignItems: "center", flexShrink: 0 }}>
                        {action}
                        <Box sx={{ display: { xs: "none", md: "flex" }, gap: 0.5 }}>
                            <IconButton size="small" aria-label={`Scroll ${title} left`} onClick={() => scroll(-1)}>
                                <ChevronLeftRoundedIcon fontSize="small" />
                            </IconButton>
                            <IconButton size="small" aria-label={`Scroll ${title} right`} onClick={() => scroll(1)}>
                                <ChevronRightRoundedIcon fontSize="small" />
                            </IconButton>
                        </Box>
                    </Stack>
                </Stack>
            )}
            <Box
                ref={ref}
                className="scroll-row"
                sx={{
                    display: "grid",
                    gridAutoFlow: "column",
                    gridAutoColumns: { xs: "38%", sm: "150px", lg: "164px" },
                    gap: { xs: 1.5, sm: 2 },
                    overflowX: "auto",
                    scrollSnapType: "x mandatory",
                    "& > *": { scrollSnapAlign: "start" },
                }}
            >
                {items.map((m) => (
                    <MediaCard key={`${m.type}-${m.id}`} media={m} />
                ))}
                {loading && !items.length && Array.from({ length: 8 }).map((_, i) => <MediaCardSkeleton key={`s${i}`} />)}
            </Box>
        </Box>
    );
}
