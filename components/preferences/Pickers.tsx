"use client";
import { Avatar, Box, ButtonBase, Chip, Stack, Typography } from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { GENRES } from "@/common/genre_data";
import { STREAMING_PROVIDERS } from "@/common/provider_data";
import { tmdbImage } from "@/lib/images";
import type { GenreKey } from "@/lib/store";

function toggle<T>(list: T[], value: T): T[] {
    return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

export function GenrePicker({ value, onChange }: { value: GenreKey[]; onChange: (next: GenreKey[]) => void }) {
    return (
        <Stack direction="row" useFlexGap spacing={1} sx={{ flexWrap: "wrap" }}>
            {GENRES.map((g) => {
                const selected = value.includes(g.id);
                return (
                    <Chip
                        key={g.id}
                        label={g.name}
                        clickable
                        onClick={() => onChange(toggle(value, g.id as GenreKey))}
                        icon={selected ? <CheckCircleIcon /> : undefined}
                        color={selected ? "primary" : "default"}
                        variant={selected ? "filled" : "outlined"}
                        aria-pressed={selected}
                    />
                );
            })}
        </Stack>
    );
}

export function PlatformPicker({ value, onChange }: { value: number[]; onChange: (next: number[]) => void }) {
    return (
        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(96px, 1fr))", gap: 1.5 }}>
            {STREAMING_PROVIDERS.map((p) => {
                const selected = value.includes(p.id);
                return (
                    <ButtonBase
                        key={p.id}
                        onClick={() => onChange(toggle(value, p.id))}
                        aria-pressed={selected}
                        sx={{
                            flexDirection: "column",
                            gap: 1,
                            p: 1.25,
                            borderRadius: 3,
                            border: "2px solid",
                            borderColor: selected ? "primary.main" : "divider",
                            bgcolor: selected ? "primary.container" : "transparent",
                            position: "relative",
                        }}
                    >
                        {selected && <CheckCircleIcon color="primary" sx={{ position: "absolute", top: 4, right: 4, fontSize: 18 }} />}
                        <Avatar variant="rounded" src={tmdbImage(p.logo_path, "w92") ?? undefined} alt="" sx={{ width: 44, height: 44, borderRadius: 2 }}>
                            {p.name[0]}
                        </Avatar>
                        <Typography variant="caption" sx={{ fontWeight: 600, lineHeight: 1.2, textAlign: "center" }}>
                            {p.name}
                        </Typography>
                    </ButtonBase>
                );
            })}
        </Box>
    );
}

/** Regions TMDB has good watch-provider data for. */
export const REGIONS: { code: string; name: string }[] = [
    { code: "TR", name: "Türkiye" },
    { code: "US", name: "United States" },
    { code: "GB", name: "United Kingdom" },
    { code: "DE", name: "Germany" },
    { code: "FR", name: "France" },
    { code: "ES", name: "Spain" },
    { code: "IT", name: "Italy" },
    { code: "NL", name: "Netherlands" },
    { code: "CA", name: "Canada" },
    { code: "AU", name: "Australia" },
    { code: "BR", name: "Brazil" },
    { code: "MX", name: "Mexico" },
    { code: "IN", name: "India" },
    { code: "JP", name: "Japan" },
    { code: "KR", name: "South Korea" },
    { code: "SE", name: "Sweden" },
    { code: "PL", name: "Poland" },
    { code: "AE", name: "United Arab Emirates" },
];
