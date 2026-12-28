"use client";
import { Avatar, Box, Link as MuiLink, Stack, Tooltip, Typography } from "@mui/material";
import { tmdbImage } from "@/lib/images";
import { useHydrated, usePreferences } from "@/lib/store";
import type { RegionProviders, WatchProvider } from "@/lib/types";

const KINDS: { key: keyof Omit<RegionProviders, "link">; label: string }[] = [
    { key: "flatrate", label: "Stream" },
    { key: "free", label: "Free" },
    { key: "ads", label: "With ads" },
    { key: "rent", label: "Rent" },
    { key: "buy", label: "Buy" },
];

export default function WhereToWatch({ providers }: { providers: Record<string, RegionProviders> }) {
    const hydrated = useHydrated();
    const [prefs] = usePreferences();
    const region = prefs.region;
    const entry = providers[region];
    const mine = new Set(prefs.favoritePlatforms);

    if (!hydrated) return null;

    return (
        <Box>
            <Typography variant="h6" component="h2">
                Where to watch
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                In {region}. Change your country in Settings.
            </Typography>
            {!entry || KINDS.every((k) => !entry[k.key]?.length) ? (
                <Typography color="text.secondary" variant="body2">
                    No streaming options are listed here yet.
                </Typography>
            ) : (
                <Stack spacing={1.5}>
                    {KINDS.filter((k) => entry[k.key]?.length).map((k) => (
                        <Stack key={k.key} direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                            <Typography variant="body2" color="text.secondary" sx={{ width: 72, flexShrink: 0 }}>
                                {k.label}
                            </Typography>
                            <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
                                {entry[k.key]!.map((p: WatchProvider) => (
                                    <Tooltip key={p.id} title={mine.has(p.id) ? `${p.name} (yours)` : p.name}>
                                        <Avatar
                                            variant="rounded"
                                            src={tmdbImage(p.logoPath, "w92") ?? undefined}
                                            alt={p.name}
                                            sx={{
                                                width: 40,
                                                height: 40,
                                                borderRadius: 1,
                                                outline: mine.has(p.id) ? "2px solid" : "none",
                                                outlineOffset: 2,
                                                outlineColor: "primary.main",
                                            }}
                                        >
                                            {p.name[0]}
                                        </Avatar>
                                    </Tooltip>
                                ))}
                            </Stack>
                        </Stack>
                    ))}
                    {entry.link && (
                        <Typography variant="caption" color="text.secondary">
                            Availability from{" "}
                            <MuiLink href={entry.link} target="_blank" rel="noopener noreferrer">
                                JustWatch via TMDB
                            </MuiLink>
                            .
                        </Typography>
                    )}
                </Stack>
            )}
        </Box>
    );
}
