"use client";
import { Box, Stack, Tab, Tabs, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import { useState } from "react";
import HeroPick from "@/components/media/HeroPick";
import MediaGrid from "@/components/media/MediaGrid";
import { useApi } from "@/lib/useApi";
import type { MediaSummary, PagedResult } from "@/lib/types";

type Filter = "all" | "movie" | "tv";

export default function TrendingContent() {
    const [period, setPeriod] = useState<"day" | "week">("day");
    const [filter, setFilter] = useState<Filter>("all");
    const { data, loading, error } = useApi<PagedResult<MediaSummary>>(`/api/tmdb/trending?type=${filter}&window=${period}`);

    const items = data?.results ?? [];
    const topIndex = items.findIndex((m) => m.backdropPath && m.overview);
    const top = topIndex >= 0 ? items[topIndex] : null;
    const rest = items.filter((_, i) => i !== topIndex);
    const showLoading = loading && !data;

    return (
        <Stack spacing={4} sx={{ pt: 2 }}>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ justifyContent: "space-between", alignItems: { sm: "flex-end" } }}>
                <Box>
                    <Typography variant="h4" component="h1">
                        Trending
                    </Typography>
                    <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                        What people are watching {period === "day" ? "today" : "this week"}.
                    </Typography>
                </Box>
                <ToggleButtonGroup exclusive size="small" value={period} onChange={(_e, v) => v && setPeriod(v)} aria-label="Time window">
                    <ToggleButton value="day" sx={{ px: 2 }}>
                        Today
                    </ToggleButton>
                    <ToggleButton value="week" sx={{ px: 2 }}>
                        This week
                    </ToggleButton>
                </ToggleButtonGroup>
            </Stack>

            <Tabs value={filter} onChange={(_e, v: Filter) => setFilter(v)} aria-label="Type" sx={{ borderBottom: "1px solid", borderColor: "divider", minHeight: 40, "& .MuiTab-root": { minHeight: 40 } }}>
                <Tab value="all" label="All" />
                <Tab value="movie" label="Movies" />
                <Tab value="tv" label="Series" />
            </Tabs>

            {(showLoading || top) && !error && (
                <HeroPick media={top} loading={showLoading} eyebrow={`Most watched ${period === "day" ? "today" : "this week"}`} />
            )}

            <MediaGrid items={rest} loading={showLoading} error={error} />
        </Stack>
    );
}
