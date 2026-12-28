"use client"
import { Avatar, Box, InputAdornment, OutlinedInput, useMediaQuery, useTheme } from "@mui/material";
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import CloseIcon from '@mui/icons-material/Close';
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import DashboardLogo from "./DashboardLogo";
import { Suspense, useState } from "react";
import { RoundedSquareIconButton } from "./RoundedSquareIconButton";
import { useHydrated, usePreferences } from "@/lib/store";

/** Defined outside Header so typing doesn't remount the input and lose focus. */
function SearchBar({ flexGrow, autoFocus = false }: { flexGrow: number, autoFocus?: boolean }) {
    const router = useRouter();
    const pathname = usePathname();
    const params = useSearchParams();
    const current = pathname === "/search" ? params.get("q") ?? "" : "";
    const [value, setValue] = useState(current);
    const [lastCurrent, setLastCurrent] = useState(current);

    // Keep the box in step when the URL's query changes (back/forward).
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
                if (q) router.push(`/search?q=${encodeURIComponent(q)}`);
            }}
            sx={{ flexGrow, marginRight: 2, display: "flex", maxWidth: 520 }}
        >
            <OutlinedInput
                size="small"
                fullWidth
                autoFocus={autoFocus}
                placeholder="Search a movie or a TV show"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                inputProps={{ "aria-label": "Search movies and series", enterKeyHint: "search" }}
                startAdornment={
                    <InputAdornment position="start" sx={{ color: 'text.primary' }}>
                        <SearchRoundedIcon fontSize="small" />
                    </InputAdornment>
                }
            />
        </Box>
    );
}

function ProfileAvatar() {
    const hydrated = useHydrated();
    const [prefs] = usePreferences();
    const initial = hydrated && prefs.name ? prefs.name[0].toUpperCase() : "?";
    return (
        <Box
            sx={{ borderRadius: 200, marginRight: 1, textDecoration: "none" }}
            component={Link}
            href={"/profile"}
            aria-label="Your profile"
        >
            <Avatar sx={{ width: 36, height: 36, bgcolor: "primary.main", color: "primary.on", fontWeight: 700 }}>{initial}</Avatar>
        </Box>
    );
}

function SearchToggleButton({ open, onToggle }: { open: boolean, onToggle: () => void }) {
    return <RoundedSquareIconButton
        onClick={onToggle}
        aria-label={open ? "Close search" : "Open search"}
    >
        {open ? <CloseIcon /> : <SearchRoundedIcon />}
    </RoundedSquareIconButton>
}

export default function Header() {

    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down(640));
    const [searchOpen, setSearchOpen] = useState(false)

    const toggleSearch = () => setSearchOpen(!searchOpen);

    return (
        <Box
            sx={{
                backgroundColor: "background.default",
                height: "64px",
                width: "100%",
                flexShrink: 0,
                paddingTop: "12px",
                paddingX: "12px",
                display: "flex",
                alignItems: "center"
            }}
        >
            <Suspense>
            {
                (isMobile) ?
                    (searchOpen) ?
                        <Box
                            sx={{
                                display: "flex",
                                flexDirection: "row",
                                width: "100%",
                                marginRight: 2
                            }}
                        >
                            <SearchBar flexGrow={1} autoFocus />
                            <SearchToggleButton open={searchOpen} onToggle={toggleSearch} />
                        </Box> :
                        <Box
                            sx={{
                                display: "flex",
                                flexDirection: "row",
                                justifyContent: "space-between",
                                width: "100%",
                                marginRight: 2
                            }}
                        >
                            <DashboardLogo sidebarOpen />
                            <Box sx={{flexGrow: 1}}></Box>
                            <SearchToggleButton open={searchOpen} onToggle={toggleSearch} />
                        </Box> :
                    <SearchBar flexGrow={1} />

            }
            </Suspense>

            <Box sx={{flexGrow: (isMobile) ? 0 : 1}}></Box>

            <ProfileAvatar />
        </Box>
    );
}
