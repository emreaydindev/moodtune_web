"use client";
import { Badge, Box, Button, MenuItem, Stack, Tab, Tabs, TextField, Typography } from "@mui/material";
import CasinoOutlinedIcon from "@mui/icons-material/CasinoOutlined";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import MediaGrid from "@/components/media/MediaGrid";
import { titleHref } from "@/lib/images";
import { useHydrated, useLibrary, type LibraryList } from "@/lib/store";

type Sort = "recent" | "title" | "rating" | "year";
type TypeFilter = "all" | "movie" | "tv";

const TABS: { value: LibraryList; label: string; empty: string }[] = [
    { value: "watchlist", label: "Watchlist", empty: "Save titles with the bookmark on any poster and they'll wait for you here." },
    { value: "watched", label: "Watched", empty: "Mark titles as watched on their page to keep a diary of what you've seen." },
    { value: "favorites", label: "Favourites", empty: "Heart the titles you love. They help MoodTune learn your taste." },
];

export default function LibraryContent() {
    const hydrated = useHydrated();
    const library = useLibrary();
    const router = useRouter();
    const [tab, setTab] = useState<LibraryList>("watchlist");
    const [sort, setSort] = useState<Sort>("recent");
    const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");

    const items = useMemo(() => {
        const list = library[tab].filter((m) => typeFilter === "all" || m.type === typeFilter);
        const sorted = [...list];
        if (sort === "title") sorted.sort((a, b) => a.title.localeCompare(b.title));
        if (sort === "rating") sorted.sort((a, b) => b.rating - a.rating);
        if (sort === "year") sorted.sort((a, b) => (b.year ?? "").localeCompare(a.year ?? ""));
        return sorted;
    }, [library, tab, sort, typeFilter]);

    const surprise = () => {
        const pick = items[Math.floor(Math.random() * items.length)];
        if (pick) router.push(titleHref(pick.type, pick.id));
    };

    const current = TABS.find((t) => t.value === tab)!;

    return (
        <Stack spacing={3}>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ justifyContent: "space-between", alignItems: { sm: "flex-end" } }}>
                <Box>
                    <Typography variant="h4" component="h1" sx={{ fontFamily: "Sora", fontWeight: 800 }}>
                        Your library
                    </Typography>
                    <Typography color="text.secondary">Saved in this browser. Export it anytime from Settings.</Typography>
                </Box>
                {tab === "watchlist" && items.length > 1 && (
                    <Button variant="contained" startIcon={<CasinoOutlinedIcon />} onClick={surprise}>
                        Surprise me
                    </Button>
                )}
            </Stack>

            <Tabs value={tab} onChange={(_e, v: LibraryList) => setTab(v)} variant="scrollable" allowScrollButtonsMobile>
                {TABS.map((t) => (
                    <Tab
                        key={t.value}
                        value={t.value}
                        label={
                            <Badge color="primary" badgeContent={hydrated ? library[t.value].length : 0} max={999} sx={{ pr: 2 }}>
                                {t.label}
                            </Badge>
                        }
                    />
                ))}
            </Tabs>

            <Stack direction="row" spacing={2}>
                <TextField select size="small" label="Sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)} sx={{ minWidth: 160 }}>
                    <MenuItem value="recent">Recently added</MenuItem>
                    <MenuItem value="title">Title A–Z</MenuItem>
                    <MenuItem value="rating">Rating</MenuItem>
                    <MenuItem value="year">Newest release</MenuItem>
                </TextField>
                <TextField select size="small" label="Show" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value as TypeFilter)} sx={{ minWidth: 140 }}>
                    <MenuItem value="all">Everything</MenuItem>
                    <MenuItem value="movie">Movies</MenuItem>
                    <MenuItem value="tv">Series</MenuItem>
                </TextField>
            </Stack>

            <MediaGrid
                items={hydrated ? items : []}
                loading={!hydrated}
                skeletons={6}
                empty={
                    <Stack spacing={2} sx={{ alignItems: "center" }}>
                        <Typography>{current.empty}</Typography>
                        <Button variant="outlined" component={Link} href="/browse">
                            Find something to watch
                        </Button>
                    </Stack>
                }
            />
        </Stack>
    );
}
