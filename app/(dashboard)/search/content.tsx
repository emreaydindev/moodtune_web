"use client";
import { Box, Button, Stack, Typography } from "@mui/material";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import MediaGrid from "@/components/media/MediaGrid";
import { getJson } from "@/lib/useApi";
import type { ApiError, MediaSummary, PagedResult } from "@/lib/types";

export default function SearchContent() {
    const q = (useSearchParams().get("q") ?? "").trim();
    const [page, setPage] = useState(1);
    const [items, setItems] = useState<MediaSummary[]>([]);
    const [totalPages, setTotalPages] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<ApiError | null>(null);

    useEffect(() => {
        /* eslint-disable react-hooks/set-state-in-effect -- a new query starts a new list */
        setItems([]);
        setPage(1);
        setTotalPages(0);
        /* eslint-enable react-hooks/set-state-in-effect */
    }, [q]);

    useEffect(() => {
        if (!q) return;
        const controller = new AbortController();
        setLoading(true); // eslint-disable-line react-hooks/set-state-in-effect
        setError(null);
        getJson<PagedResult<MediaSummary>>(`/api/tmdb/search?q=${encodeURIComponent(q)}&page=${page}`, controller.signal)
            .then((data) => {
                setTotalPages(data.totalPages);
                setItems((prev) => (page === 1 ? data.results : [...prev, ...data.results]));
            })
            .catch((e) => {
                if (!controller.signal.aborted) setError(e as ApiError);
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });
        return () => controller.abort();
    }, [q, page]);

    return (
        <Stack spacing={3}>
            <Typography variant="h4" component="h1" sx={{ fontFamily: "Sora", fontWeight: 800 }}>
                {q ? <>Results for “{q}”</> : "Search"}
            </Typography>
            {q ? (
                <MediaGrid items={items} loading={loading} error={error} empty={`Nothing found for “${q}”. Check the spelling or try the original title.`} />
            ) : (
                <Typography color="text.secondary">Type a movie or a series in the search bar above.</Typography>
            )}
            {!loading && items.length > 0 && page < totalPages && (
                <Box sx={{ textAlign: "center" }}>
                    <Button variant="outlined" onClick={() => setPage((p) => p + 1)}>
                        Show more
                    </Button>
                </Box>
            )}
        </Stack>
    );
}
