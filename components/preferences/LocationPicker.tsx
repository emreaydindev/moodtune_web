"use client";
import { Alert, Autocomplete, Button, CircularProgress, Stack, TextField, Typography } from "@mui/material";
import MyLocationIcon from "@mui/icons-material/MyLocation";
import { useEffect, useState } from "react";
import { searchPlaces, type PlaceResult } from "@/lib/weather";
import type { SavedLocation } from "@/lib/store";

/**
 * Lets someone share their location, or type a city instead.
 * Only coordinates rounded to ~1 km are kept, and only in this browser.
 */
export default function LocationPicker({
    value,
    onChange,
    compact = false,
}: {
    value: SavedLocation | null;
    onChange: (loc: SavedLocation | null, countryCode?: string) => void;
    compact?: boolean;
}) {
    const [detecting, setDetecting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [query, setQuery] = useState("");
    const [options, setOptions] = useState<PlaceResult[]>([]);
    const [searching, setSearching] = useState(false);

    useEffect(() => {
        const q = query.trim();
        if (q.length < 2) return;
        const controller = new AbortController();
        const t = setTimeout(() => {
            setSearching(true);
            searchPlaces(q, controller.signal)
                .then(setOptions)
                .catch(() => {})
                .finally(() => setSearching(false));
        }, 300);
        return () => {
            clearTimeout(t);
            controller.abort();
        };
    }, [query]);

    const detect = () => {
        setError(null);
        if (!navigator.geolocation) {
            setError("Your browser can't share a location. Type a city instead.");
            return;
        }
        setDetecting(true);
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                onChange({
                    lat: Math.round(pos.coords.latitude * 100) / 100,
                    lng: Math.round(pos.coords.longitude * 100) / 100,
                    label: "Current location",
                });
                setDetecting(false);
            },
            () => {
                setError("Location access was blocked. You can type a city instead.");
                setDetecting(false);
            },
            { maximumAge: 10 * 60 * 1000, timeout: 10000 },
        );
    };

    return (
        <Stack spacing={1.5}>
            {value && !compact && (
                <Typography variant="body2" color="text.secondary">
                    Using: <strong>{value.label ?? `${value.lat}, ${value.lng}`}</strong>
                </Typography>
            )}
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ alignItems: { sm: "center" } }}>
                <Button
                    variant="outlined"
                    startIcon={detecting ? <CircularProgress size={16} /> : <MyLocationIcon />}
                    onClick={detect}
                    disabled={detecting}
                    sx={{ flexShrink: 0 }}
                >
                    Use my location
                </Button>
                <Autocomplete<PlaceResult, false, false, false>
                    size="small"
                    fullWidth
                    options={query.trim().length >= 2 ? options : []}
                    loading={searching}
                    filterOptions={(x) => x}
                    getOptionLabel={(o) => [o.name, o.admin1, o.country].filter(Boolean).join(", ")}
                    isOptionEqualToValue={(a, b) => a.id === b.id}
                    onInputChange={(_e, v) => setQuery(v)}
                    onChange={(_e, place) => {
                        if (!place) return;
                        onChange(
                            { lat: place.lat, lng: place.lng, label: [place.name, place.country].filter(Boolean).join(", ") },
                            place.countryCode,
                        );
                    }}
                    noOptionsText={query.trim().length < 2 ? "Type a city" : "No matching city"}
                    renderInput={(params) => <TextField {...params} label="Or search a city" />}
                />
                {value && (
                    <Button color="inherit" onClick={() => onChange(null)} sx={{ flexShrink: 0 }}>
                        Clear
                    </Button>
                )}
            </Stack>
            {error && <Alert severity="info">{error}</Alert>}
        </Stack>
    );
}
