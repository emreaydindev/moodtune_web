"use client";
import { Avatar, Box, IconButton, InputBase, Stack, Tooltip, useMediaQuery, useTheme } from "@mui/material";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import CloseIcon from "@mui/icons-material/Close";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useHydrated, usePreferences } from "@/lib/store";

const LINKS = [
    { href: "/browse", label: "For you" },
    { href: "/trending", label: "Trending" },
    { href: "/library", label: "Library" },
];

function Brand() {
    return (
        <Box component={Link} href="/browse" sx={{ display: "flex", alignItems: "center", gap: 1, textDecoration: "none", color: "text.primary" }}>
            <Image src="/logo_gradient.svg" alt="" width={26} height={26} />
            <Box component="span" sx={{ fontFamily: "var(--font-sora), Sora, sans-serif", fontWeight: 600, fontSize: 17, letterSpacing: "-0.02em" }}>
                MoodTune
            </Box>
        </Box>
    );
}

function SearchField({ autoFocus = false, onDone }: { autoFocus?: boolean; onDone?: () => void }) {
    const router = useRouter();
    const pathname = usePathname();
    const params = useSearchParams();
    const current = pathname === "/search" ? params.get("q") ?? "" : "";
    const [value, setValue] = useState(current);
    const [lastCurrent, setLastCurrent] = useState(current);

    // Keep the field in step when the URL's query changes (back/forward).
    if (current !== lastCurrent) {
        setLastCurrent(current);
        setValue(current);
    }

    return (
        <Box
            component="form"
            role="search"
            onSubmit={(e: React.FormEvent) => {
                e.preventDefault();
                const q = value.trim();
                if (q) {
                    router.push(`/search?q=${encodeURIComponent(q)}`);
                    onDone?.();
                }
            }}
            sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                px: 1.5,
                height: 36,
                width: "100%",
                borderRadius: 1.5,
                bgcolor: "surfaceContainerHigh",
                color: "text.secondary",
            }}
        >
            <SearchRoundedIcon sx={{ fontSize: 18 }} />
            <InputBase
                autoFocus={autoFocus}
                placeholder="Search movies and series"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                inputProps={{ "aria-label": "Search movies and series", enterKeyHint: "search" }}
                sx={{ flex: 1, fontSize: 14, color: "text.primary" }}
            />
        </Box>
    );
}

function ProfileLink() {
    const hydrated = useHydrated();
    const [prefs] = usePreferences();
    const initial = hydrated && prefs.name ? prefs.name[0].toUpperCase() : "?";
    return (
        <Tooltip title="Profile">
            <Box component={Link} href="/profile" aria-label="Your profile" sx={{ textDecoration: "none" }}>
                <Avatar sx={{ width: 30, height: 30, fontSize: 13, fontWeight: 600, bgcolor: "surfaceContainerHighest", color: "text.primary" }}>{initial}</Avatar>
            </Box>
        </Tooltip>
    );
}

export default function TopBar() {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
    const pathname = usePathname();
    const [searchOpen, setSearchOpen] = useState(false);

    return (
        <Box component="header" sx={{ borderBottom: "1px solid", borderColor: "divider", bgcolor: "background.default", flexShrink: 0 }}>
            <Stack
                direction="row"
                spacing={3}
                sx={{ alignItems: "center", height: 56, px: { xs: 2, sm: 4 }, mx: "auto", maxWidth: 1464 }}
            >
                {isMobile && searchOpen ? (
                    <>
                        <Suspense>
                            <SearchField autoFocus onDone={() => setSearchOpen(false)} />
                        </Suspense>
                        <IconButton aria-label="Close search" onClick={() => setSearchOpen(false)} size="small">
                            <CloseIcon fontSize="small" />
                        </IconButton>
                    </>
                ) : (
                    <>
                        <Brand />
                        {!isMobile && (
                            <Stack component="nav" direction="row" spacing={3} aria-label="Main">
                                {LINKS.map((l) => {
                                    const active = pathname === l.href;
                                    return (
                                        <Box
                                            key={l.href}
                                            component={Link}
                                            href={l.href}
                                            aria-current={active ? "page" : undefined}
                                            sx={{
                                                fontSize: 14,
                                                fontWeight: 500,
                                                textDecoration: "none",
                                                color: active ? "text.primary" : "text.secondary",
                                                py: 2,
                                                borderBottom: "2px solid",
                                                borderColor: active ? "primary.main" : "transparent",
                                                "&:hover": { color: "text.primary" },
                                            }}
                                        >
                                            {l.label}
                                        </Box>
                                    );
                                })}
                            </Stack>
                        )}
                        <Box sx={{ flexGrow: 1 }} />
                        {isMobile ? (
                            <IconButton aria-label="Open search" onClick={() => setSearchOpen(true)} size="small">
                                <SearchRoundedIcon fontSize="small" />
                            </IconButton>
                        ) : (
                            <Box sx={{ width: { sm: 220, md: 320 } }}>
                                <Suspense>
                                    <SearchField />
                                </Suspense>
                            </Box>
                        )}
                        {!isMobile && (
                            <Tooltip title="Settings">
                                <IconButton component={Link} href="/settings" aria-label="Settings" size="small" sx={{ color: pathname === "/settings" ? "text.primary" : "text.secondary" }}>
                                    <SettingsOutlinedIcon fontSize="small" />
                                </IconButton>
                            </Tooltip>
                        )}
                        <ProfileLink />
                    </>
                )}
            </Stack>
        </Box>
    );
}
