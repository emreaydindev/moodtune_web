"use client";
import { Avatar, Box, Chip, Link as MuiLink, Stack, Tooltip, Typography } from "@mui/material";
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
            <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>
                Where to watch <Chip size="small" label={region} sx={{ ml: 0.5 }} />
            </Typography>
            {!entry || KINDS.every((k) => !entry[k.key]?.length) ? (
                <Typography color="text.secondary" variant="body2">
                    No streaming options listed for {region} yet. You can change your region in Settings.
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
                                                width: 44,
                                                height: 44,
                                                borderRadius: 2,
                                                outline: mine.has(p.id) ? "3px solid" : "none",
                                                outlineColor: "secondary.main",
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
