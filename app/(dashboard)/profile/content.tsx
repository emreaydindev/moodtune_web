"use client";
import { Avatar, Box, Button, Chip, Stack, Typography } from "@mui/material";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import Link from "next/link";
import { useMemo } from "react";
import { MediaRow } from "@/components/media/MediaGrid";
import { STREAMING_PROVIDERS } from "@/common/provider_data";
import { genreName, genreNameFromTmdbId, getMood } from "@/lib/mood";
import { useHydrated, useLibrary, usePreferences } from "@/lib/store";

function Stat({ label, value }: { label: string; value: number | string }) {
    return (
        <Box sx={{ p: 2, borderRadius: 3, bgcolor: "surfaceContainerHigh", minWidth: 120, flex: 1 }}>
            <Typography sx={{ fontSize: 28, fontWeight: 800, fontFamily: "Sora" }}>{value}</Typography>
            <Typography variant="body2" color="text.secondary">
                {label}
            </Typography>
        </Box>
    );
}

export default function ProfileContent() {
    const hydrated = useHydrated();
    const [prefs] = usePreferences();
    const library = useLibrary();

    // The genre that shows up most in watched + favourites is the "taste" headline.
    const topGenre = useMemo(() => {
        const counts = new Map<string, number>();
        for (const m of [...library.watched, ...library.favorites]) {
            for (const id of m.genreIds) {
                const name = genreNameFromTmdbId(id, m.type);
                if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
            }
        }
        return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
    }, [library]);

    if (!hydrated) return null;

    const name = prefs.name || "Guest";
    const platforms = STREAMING_PROVIDERS.filter((p) => prefs.favoritePlatforms.includes(p.id));
    const mood = getMood(prefs.lastMood);

    return (
        <Stack spacing={4} sx={{ maxWidth: 1000 }}>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={3} sx={{ alignItems: { sm: "center" } }}>
                <Avatar sx={{ width: 88, height: 88, fontSize: 36, bgcolor: "primary.main", color: "primary.on" }}>{name[0]?.toUpperCase()}</Avatar>
                <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="h4" component="h1" sx={{ fontFamily: "Sora", fontWeight: 800 }}>
                        {name}
                    </Typography>
                    <Typography color="text.secondary">
                        {mood ? `Last feeling ${mood.label.toLowerCase()} ${mood.emoji}` : "Guest profile, saved in this browser"}
                        {prefs.location?.label ? ` · ${prefs.location.label}` : ""}
                    </Typography>
                </Box>
                <Button variant="outlined" startIcon={<EditOutlinedIcon />} component={Link} href="/settings">
                    Edit preferences
                </Button>
            </Stack>

            <Stack direction="row" spacing={2} useFlexGap sx={{ flexWrap: "wrap" }}>
                <Stat label="On your watchlist" value={library.watchlist.length} />
                <Stat label="Watched" value={library.watched.length} />
                <Stat label="Favourites" value={library.favorites.length} />
                <Stat label="Top genre" value={topGenre ?? "—"} />
            </Stack>

            <Box>
                <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>
                    Favourite genres
                </Typography>
                {prefs.favoriteGenres.length ? (
                    <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
                        {prefs.favoriteGenres.map((g) => (
                            <Chip key={String(g)} label={genreName(g)} color="primary" variant="outlined" />
                        ))}
                    </Stack>
                ) : (
                    <Typography color="text.secondary">None picked yet.</Typography>
                )}
            </Box>

            <Box>
                <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>
                    Streaming services
                </Typography>
                {platforms.length ? (
                    <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
                        {platforms.map((p) => (
                            <Chip key={p.id} label={p.name} />
                        ))}
                    </Stack>
                ) : (
                    <Typography color="text.secondary">None picked yet.</Typography>
                )}
            </Box>

            {library.favorites.length > 0 && (
                <Box>
                    <Typography variant="h6" sx={{ fontWeight: 800, mb: 2 }}>
                        Your favourites
                    </Typography>
                    <MediaRow items={library.favorites.slice(0, 12)} />
                </Box>
            )}
        </Stack>
    );
}
