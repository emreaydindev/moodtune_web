"use client";
import { Alert, Box, Button, Chip, FormControlLabel, Stack, Switch, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import ShuffleIcon from "@mui/icons-material/Shuffle";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import MoodPicker from "@/components/media/MoodPicker";
import WeatherCard from "@/components/media/WeatherCard";
import MediaGrid from "@/components/media/MediaGrid";
import LocationPicker from "@/components/preferences/LocationPicker";
import { genreIdsFor, greeting, recommend, type MoodId } from "@/lib/mood";
import { updatePreferences, useHydrated, usePreferences } from "@/lib/store";
import { getJson } from "@/lib/useApi";
import { useWeather } from "@/lib/useWeather";
import type { ApiError, MediaSummary, MediaType, PagedResult } from "@/lib/types";

export default function BrowseContent() {
    const hydrated = useHydrated();
    const [prefs] = usePreferences();
    const { weather, loading: weatherLoading } = useWeather(prefs.location);

    const [type, setType] = useState<MediaType>("movie");
    const [start, setStart] = useState({ page: 1, nonce: 0 });
    const [page, setPage] = useState(1);
    const [items, setItems] = useState<MediaSummary[]>([]);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<ApiError | null>(null);
    const [showLocation, setShowLocation] = useState(false);

    const mood = prefs.lastMood;
    const rec = useMemo(
        () => recommend({ mood, weather, favoriteGenres: prefs.favoriteGenres }),
        [mood, weather, prefs.favoriteGenres],
    );

    const filterByPlatforms = prefs.onlyMyPlatforms && prefs.favoritePlatforms.length > 0;

    // Everything that defines the result list except the page number.
    const baseQuery = useMemo(() => {
        const params = new URLSearchParams({ type });
        const genres = genreIdsFor(rec.topKeys, type);
        if (genres.length) params.set("genres", genres.join(","));
        if (filterByPlatforms) {
            params.set("providers", prefs.favoritePlatforms.join(","));
            params.set("region", prefs.region);
        }
        return params.toString();
    }, [type, rec.topKeys, filterByPlatforms, prefs.favoritePlatforms, prefs.region]);

    // Shuffling jumps to a random early page of the same results so it feels fresh.
    const reshuffle = () =>
        setStart((s) => ({ page: 1 + Math.floor(Math.random() * Math.min(totalPages, 5)), nonce: s.nonce + 1 }));

    useEffect(() => {
        /* eslint-disable react-hooks/set-state-in-effect -- a new query starts a new list */
        setItems([]);
        setPage(start.page);
        /* eslint-enable react-hooks/set-state-in-effect */
    }, [baseQuery, start]);

    useEffect(() => {
        if (!hydrated) return;
        const controller = new AbortController();
        setLoading(true); // eslint-disable-line react-hooks/set-state-in-effect
        setError(null);
        getJson<PagedResult<MediaSummary>>(`/api/tmdb/discover?${baseQuery}&page=${page}`, controller.signal)
            .then((data) => {
                setTotalPages(data.totalPages);
                setItems((prev) => {
                    const seen = new Set(prev.map((m) => m.id));
                    return [...prev, ...data.results.filter((m) => !seen.has(m.id))];
                });
            })
            .catch((e) => {
                if (!controller.signal.aborted) setError(e as ApiError);
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });
        return () => controller.abort();
    }, [baseQuery, page, hydrated, start.nonce]);

    const setMood = (m: MoodId | null) => updatePreferences({ lastMood: m });
    const name = hydrated && prefs.name ? `, ${prefs.name.split(" ")[0]}` : "";

    return (
        <Stack spacing={3}>
            <Stack direction={{ xs: "column", md: "row" }} spacing={2} sx={{ justifyContent: "space-between", alignItems: { md: "center" } }}>
                <Box>
                    <Typography variant="h4" component="h1" sx={{ fontFamily: "Sora", fontWeight: 800 }}>
                        {greeting()}
                        {name}
                    </Typography>
                    <Typography color="text.secondary">How are you feeling right now?</Typography>
                </Box>
                {hydrated && prefs.location ? (
                    <Box onClick={() => setShowLocation((v) => !v)} sx={{ cursor: "pointer" }} title="Change location">
                        <WeatherCard weather={weather} loading={weatherLoading} place={prefs.location.label} />
                    </Box>
                ) : (
                    hydrated && (
                        <Button variant="outlined" onClick={() => setShowLocation((v) => !v)}>
                            Add your weather
                        </Button>
                    )
                )}
            </Stack>

            {showLocation && (
                <Box sx={{ p: 2, borderRadius: 3, bgcolor: "surfaceContainerLow" }}>
                    <Typography variant="subtitle2" sx={{ mb: 1 }}>
                        Your weather shapes the picks. The location stays in this browser.
                    </Typography>
                    <LocationPicker
                        value={prefs.location}
                        onChange={(loc, countryCode) => {
                            updatePreferences({ location: loc, ...(countryCode ? { region: countryCode } : {}) });
                            if (loc) setShowLocation(false);
                        }}
                    />
                </Box>
            )}

            <MoodPicker value={hydrated ? mood : null} onChange={setMood} />

            {hydrated && !prefs.onboarded && (
                <Alert
                    severity="info"
                    icon={<AutoAwesomeIcon />}
                    action={
                        <Button component={Link} href="/register" color="inherit" size="small">
                            Personalise
                        </Button>
                    }
                    sx={{ borderRadius: 3 }}
                >
                    Tell MoodTune your favourite genres and streaming services for better picks.
                </Alert>
            )}

            <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ alignItems: { sm: "center" }, justifyContent: "space-between" }}>
                <ToggleButtonGroup
                    exclusive
                    size="small"
                    value={type}
                    onChange={(_e, v: MediaType | null) => v && setType(v)}
                    aria-label="Movies or series"
                >
                    <ToggleButton value="movie" sx={{ px: 2.5, fontWeight: 700 }}>
                        Movies
                    </ToggleButton>
                    <ToggleButton value="tv" sx={{ px: 2.5, fontWeight: 700 }}>
                        Series
                    </ToggleButton>
                </ToggleButtonGroup>

                <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                    {hydrated && prefs.favoritePlatforms.length > 0 && (
                        <FormControlLabel
                            control={
                                <Switch
                                    checked={prefs.onlyMyPlatforms}
                                    onChange={(e) => updatePreferences({ onlyMyPlatforms: e.target.checked })}
                                />
                            }
                            label={`Only on my services (${prefs.region})`}
                        />
                    )}
                    <Button startIcon={<ShuffleIcon />} onClick={reshuffle}>
                        Shuffle
                    </Button>
                </Stack>
            </Stack>

            {hydrated && (
                <Stack direction="row" spacing={1} useFlexGap sx={{ alignItems: "center", flexWrap: "wrap" }}>
                    <Typography variant="body2" color="text.secondary">
                        {rec.reason}
                    </Typography>
                    {rec.topKeys.length === 0 && <Chip size="small" label="Popular right now" />}
                </Stack>
            )}

            <MediaGrid
                items={items}
                loading={loading || !hydrated}
                error={error}
                empty={
                    filterByPlatforms
                        ? "Nothing matches on your services. Try turning off “Only on my services”."
                        : "No titles matched. Try another mood."
                }
            />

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
