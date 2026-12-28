"use client";
import { Box, Button, Stack, Tab, Tabs, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import MediaGrid from "@/components/media/MediaGrid";
import { tmdbImage, titleHref } from "@/lib/images";
import { useApi } from "@/lib/useApi";
import type { MediaSummary, PagedResult } from "@/lib/types";

type Filter = "all" | "movie" | "tv";

export default function TrendingContent() {
    const [period, setPeriod] = useState<"day" | "week">("day");
    const [filter, setFilter] = useState<Filter>("all");
    const { data, loading, error } = useApi<PagedResult<MediaSummary>>(`/api/tmdb/trending?type=${filter}&window=${period}`);

    const items = data?.results ?? [];
    const [top, ...rest] = items;
    const backdrop = tmdbImage(top?.backdropPath, "w1280");

    return (
        <Stack spacing={3}>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ justifyContent: "space-between", alignItems: { sm: "flex-end" } }}>
                <Box>
                    <Typography variant="h4" component="h1" sx={{ fontFamily: "Sora", fontWeight: 800 }}>
                        Trending
                    </Typography>
                    <Typography color="text.secondary">What everyone is watching {period === "day" ? "today" : "this week"}.</Typography>
                </Box>
                <ToggleButtonGroup exclusive size="small" value={period} onChange={(_e, v) => v && setPeriod(v)} aria-label="Time window">
                    <ToggleButton value="day" sx={{ px: 2, fontWeight: 700 }}>
                        Today
                    </ToggleButton>
                    <ToggleButton value="week" sx={{ px: 2, fontWeight: 700 }}>
                        This week
                    </ToggleButton>
                </ToggleButtonGroup>
            </Stack>

            <Tabs value={filter} onChange={(_e, v: Filter) => setFilter(v)} aria-label="Type">
                <Tab value="all" label="All" />
                <Tab value="movie" label="Movies" />
                <Tab value="tv" label="Series" />
            </Tabs>

            {top && backdrop && !loading && (
                <Box
                    sx={{
                        position: "relative",
                        borderRadius: 4,
                        overflow: "hidden",
                        minHeight: { xs: 220, md: 320 },
                        display: "flex",
                        alignItems: "flex-end",
                        color: "#fff",
                    }}
                >
                    <Image src={backdrop} alt="" fill unoptimized priority sizes="100vw" style={{ objectFit: "cover" }} />
                    <Box sx={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,.85), rgba(0,0,0,.1))" }} />
                    <Box sx={{ position: "relative", p: { xs: 2.5, md: 4 }, maxWidth: 640 }}>
                        <Typography variant="overline" sx={{ fontWeight: 800, letterSpacing: 2 }}>
                            #1 {period === "day" ? "today" : "this week"}
                        </Typography>
                        <Typography variant="h4" sx={{ fontFamily: "Sora", fontWeight: 800 }}>
                            {top.title}
                        </Typography>
                        <Typography variant="body2" sx={{ opacity: 0.85, my: 1, display: { xs: "none", sm: "-webkit-box" }, WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                            {top.overview}
                        </Typography>
                        <Button variant="contained" component={Link} href={titleHref(top.type, top.id)}>
                            See details
                        </Button>
                    </Box>
                </Box>
            )}

            <MediaGrid items={backdrop ? rest : items} loading={loading} error={error} />
        </Stack>
    );
}
