"use client";
import { Box, Typography } from "@mui/material";
import type { ApiError, MediaSummary } from "@/lib/types";
import MediaCard, { MediaCardSkeleton } from "./MediaCard";
import ApiErrorNotice from "./ApiErrorNotice";

export const gridSx = {
    display: "grid",
    gap: { xs: 1.5, sm: 2.5 },
    gridTemplateColumns: {
        xs: "repeat(2, minmax(0, 1fr))",
        sm: "repeat(auto-fill, minmax(150px, 1fr))",
        lg: "repeat(auto-fill, minmax(170px, 1fr))",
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
            <Box sx={{ py: 6, textAlign: "center", color: "text.secondary" }}>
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

/** A horizontally scrolling row, for "more like this" style strips. */
export function MediaRow({ items }: { items: MediaSummary[] }) {
    return (
        <Box
            sx={{
                display: "grid",
                gridAutoFlow: "column",
                gridAutoColumns: { xs: "40%", sm: "160px" },
                gap: 2,
                overflowX: "auto",
                pb: 1,
                scrollSnapType: "x mandatory",
                "& > *": { scrollSnapAlign: "start" },
            }}
        >
            {items.map((m) => (
                <MediaCard key={`${m.type}-${m.id}`} media={m} />
            ))}
        </Box>
    );
}
