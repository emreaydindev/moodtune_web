"use client";
import { Box, Button, FormControlLabel, Stack, Switch, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import Link from "next/link";
import { useMemo, useState } from "react";
import HeroPick from "@/components/media/HeroPick";
import MoodPicker from "@/components/media/MoodPicker";
import WeatherLine from "@/components/media/WeatherLine";
import { MediaRow } from "@/components/media/MediaGrid";
import ApiErrorNotice from "@/components/media/ApiErrorNotice";
import LocationPicker from "@/components/preferences/LocationPicker";
import { genreIdsFor, getMood, greeting, recommend, weatherMoment, type MoodId } from "@/lib/mood";
import { updatePreferences, useHydrated, useLibrary, usePreferences } from "@/lib/store";
import { useApi } from "@/lib/useApi";
import { useWeather } from "@/lib/useWeather";
import { describeWeather, weatherTint } from "@/lib/weather";
import type { MediaSummary, MediaType, PagedResult } from "@/lib/types";

function discoverUrl(type: MediaType, genreKeys: string[], providers: number[] | null, region: string, page = 1) {
    const params = new URLSearchParams({ type, page: String(page) });
    const genres = genreIdsFor(genreKeys, type);
    if (genres.length) params.set("genres", genres.join(","));
    if (providers?.length) {
        params.set("providers", providers.join(","));
        params.set("region", region);
    }
    return `/api/tmdb/discover?${params}`;
}

function Label({ children }: { children: React.ReactNode }) {
    return (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            {children}
        </Typography>
    );
}

export default function BrowseContent() {
    const hydrated = useHydrated();
    const [prefs] = usePreferences();
    const library = useLibrary();
    const { weather, loading: weatherLoading } = useWeather(prefs.location);

    const [type, setType] = useState<MediaType>("movie");
    const [pick, setPick] = useState({ page: 1, index: 0 });
    const [editLocation, setEditLocation] = useState(false);

    const mood = hydrated ? prefs.lastMood : null;
    const moodInfo = getMood(mood);
    const providers = prefs.onlyMyPlatforms && prefs.favoritePlatforms.length ? prefs.favoritePlatforms : null;

    const combined = useMemo(() => recommend({ mood, weather, favoriteGenres: prefs.favoriteGenres }), [mood, weather, prefs.favoriteGenres]);
    const forWeather = useMemo(() => (weather ? recommend({ mood: null, weather, favoriteGenres: [] }).topKeys : []), [weather]);
    const forMood = useMemo(() => (mood ? recommend({ mood, weather: null, favoriteGenres: [], hour: 12 }).topKeys : []), [mood]);

    const ready = hydrated && (!prefs.location || !weatherLoading);
    const main = useApi<PagedResult<MediaSummary>>(ready ? discoverUrl(type, combined.topKeys, providers, prefs.region, pick.page) : null);
    const weatherRow = useApi<PagedResult<MediaSummary>>(ready && forWeather.length ? discoverUrl(type, forWeather, providers, prefs.region, 2) : null);
    const moodRow = useApi<PagedResult<MediaSummary>>(ready && forMood.length ? discoverUrl(type, forMood, providers, prefs.region, 2) : null);
    const servicesRow = useApi<PagedResult<MediaSummary>>(
        ready && prefs.favoritePlatforms.length ? discoverUrl(type, [], prefs.favoritePlatforms, prefs.region) : null,
    );
    const trending = useApi<PagedResult<MediaSummary>>(hydrated ? `/api/tmdb/trending?type=${type}&window=day` : null);

    // The hero prefers titles with a backdrop; the rest of the page goes in "More for right now".
    const candidates = useMemo(() => (main.data?.results ?? []).filter((m) => m.backdropPath && m.overview), [main.data]);
    const hero = candidates.length ? candidates[pick.index % candidates.length] : null;
    const more = (main.data?.results ?? []).filter((m) => m.id !== hero?.id);

    const nextPick = () => {
        if (pick.index + 1 < candidates.length) setPick({ ...pick, index: pick.index + 1 });
        else setPick({ page: main.data && pick.page < main.data.totalPages ? pick.page + 1 : 1, index: 0 });
    };
    const resetPick = () => setPick({ page: 1, index: 0 });

    const setMood = (m: MoodId | null) => {
        updatePreferences({ lastMood: m });
        resetPick();
    };

    const hour = new Date().getHours();
    const firstName = hydrated && prefs.name ? prefs.name.split(" ")[0] : "";
    const place = prefs.location?.label && prefs.location.label !== "Current location" ? prefs.location.label : null;
    const weatherSentence = weather
        ? `${weather.temperature}° and ${describeWeather(weather).toLowerCase()}${place ? ` in ${place.split(",")[0]}` : ""}.`
        : null;
    const pickLabel = hour >= 17 || hour < 5 ? "Tonight's pick" : "Today's pick";

    return (
        <Stack spacing={5}>
            <Stack direction={{ xs: "column", md: "row" }} spacing={2} sx={{ justifyContent: "space-between", alignItems: { md: "flex-end" }, pt: 2 }}>
                <Box>
                    <Typography variant="h4" component="h1">
                        {greeting(hour)}
                        {firstName ? `, ${firstName}` : ""}.
                    </Typography>
                    {hydrated && (
                        <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                            {weatherSentence ?? "Add your location and the weather will shape your picks."}{" "}
                            <Box
                                component="button"
                                type="button"
                                onClick={() => setEditLocation((v) => !v)}
                                sx={{ all: "unset", cursor: "pointer", color: "text.primary", textDecoration: "underline", textUnderlineOffset: 3 }}
                            >
                                {prefs.location ? "Change" : "Add location"}
                            </Box>
                        </Typography>
                    )}
                </Box>
                <ToggleButtonGroup
                    exclusive
                    size="small"
                    value={type}
                    onChange={(_e, v: MediaType | null) => {
                        if (v) {
                            setType(v);
                            resetPick();
                        }
                    }}
                    aria-label="Movies or series"
                >
                    <ToggleButton value="movie" sx={{ px: 2 }}>
                        Movies
                    </ToggleButton>
                    <ToggleButton value="tv" sx={{ px: 2 }}>
                        Series
                    </ToggleButton>
                </ToggleButtonGroup>
            </Stack>

            {editLocation && (
                <Box sx={{ p: 2.5, borderRadius: 2, bgcolor: "surfaceContainer" }}>
                    <LocationPicker
                        value={prefs.location}
                        onChange={(loc, countryCode) => {
                            updatePreferences({ location: loc, ...(countryCode ? { region: countryCode } : {}) });
                            if (loc) setEditLocation(false);
                            resetPick();
                        }}
                    />
                </Box>
            )}

            {main.error && !main.data ? (
                <ApiErrorNotice error={main.error} />
            ) : (
                <Box sx={{ display: "grid", gap: 3, gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1fr) 320px" }, alignItems: "stretch" }}>
                    <HeroPick
                        media={hero}
                        loading={!ready || (main.loading && !main.data)}
                        eyebrow={combined.reason ? `${pickLabel} ${combined.reason}` : pickLabel}
                        tint={weatherTint(weather)}
                        onNext={candidates.length > 1 ? nextPick : undefined}
                    />
                    <Stack spacing={3} sx={{ p: 3, borderRadius: 2, bgcolor: "surfaceContainer" }}>
                        <Box>
                            <Label>Weather</Label>
                            {weather || weatherLoading ? (
                                <WeatherLine weather={weather} loading={weatherLoading} place={place ?? undefined} />
                            ) : (
                                <Button size="small" variant="outlined" color="inherit" onClick={() => setEditLocation(true)}>
                                    Add location
                                </Button>
                            )}
                        </Box>
                        <Box>
                            <Label>How are you feeling?</Label>
                            <MoodPicker value={mood} onChange={setMood} columns={2} />
                        </Box>
                        {hydrated && prefs.favoritePlatforms.length > 0 && (
                            <FormControlLabel
                                sx={{ m: 0, justifyContent: "space-between" }}
                                labelPlacement="start"
                                control={
                                    <Switch
                                        size="small"
                                        checked={prefs.onlyMyPlatforms}
                                        onChange={(e) => {
                                            updatePreferences({ onlyMyPlatforms: e.target.checked });
                                            resetPick();
                                        }}
                                    />
                                }
                                label={<Typography variant="body2">Only on my services</Typography>}
                            />
                        )}
                        {hydrated && !prefs.onboarded && (
                            <Typography variant="body2" color="text.secondary">
                                Tell MoodTune your genres and services for closer picks.{" "}
                                <Box component={Link} href="/register" sx={{ color: "text.primary" }}>
                                    Set up
                                </Box>
                            </Typography>
                        )}
                    </Stack>
                </Box>
            )}

            <MediaRow title="More for right now" items={more} loading={!ready || (main.loading && !main.data)} />

            {weather && (
                <MediaRow
                    title={`For ${weatherMoment(weather, hour)}`}
                    subtitle={`Good with ${describeWeather(weather).toLowerCase()} outside`}
                    items={weatherRow.data?.results ?? []}
                    loading={weatherRow.loading}
                />
            )}

            {moodInfo && (
                <MediaRow
                    title={`Because you feel ${moodInfo.label.toLowerCase()}`}
                    subtitle={moodInfo.blurb}
                    items={moodRow.data?.results ?? []}
                    loading={moodRow.loading}
                />
            )}

            {hydrated && prefs.favoritePlatforms.length > 0 && (
                <MediaRow
                    title="Popular on your services"
                    subtitle={`Streaming in ${prefs.region} now`}
                    items={servicesRow.data?.results ?? []}
                    loading={servicesRow.loading}
                />
            )}

            <MediaRow
                title="Trending today"
                items={trending.data?.results ?? []}
                loading={trending.loading}
                action={
                    <Button size="small" color="inherit" component={Link} href="/trending">
                        See all
                    </Button>
                }
            />

            {hydrated && library.watchlist.length > 0 && (
                <MediaRow
                    title="Your watchlist"
                    items={library.watchlist.filter((m) => m.type === type).slice(0, 20)}
                    action={
                        <Button size="small" color="inherit" component={Link} href="/library">
                            Open library
                        </Button>
                    }
                />
            )}
        </Stack>
    );
}
