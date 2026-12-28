"use client";
import { Box, Skeleton, Typography } from "@mui/material";
import { CONDITION_LABELS, conditionEmoji, type Weather } from "@/lib/weather";

export default function WeatherCard({
    weather,
    loading,
    place,
}: {
    weather: Weather | null;
    loading: boolean;
    place?: string;
}) {
    if (loading && !weather) return <Skeleton variant="rounded" width={220} height={72} sx={{ borderRadius: 3 }} />;
    if (!weather) return null;
    return (
        <Box
            sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                px: 2,
                py: 1.25,
                borderRadius: 3,
                bgcolor: "surfaceContainerHigh",
                minWidth: 200,
            }}
            aria-label={`Weather: ${CONDITION_LABELS[weather.condition].label}, ${weather.temperature} degrees`}
        >
            <Typography sx={{ fontSize: 34, lineHeight: 1 }} aria-hidden>
                {conditionEmoji(weather)}
            </Typography>
            <Box>
                <Typography sx={{ fontWeight: 800, fontSize: 20, lineHeight: 1.1 }}>{weather.temperature}°C</Typography>
                <Typography variant="caption" color="text.secondary">
                    {CONDITION_LABELS[weather.condition].label}
                    {place ? ` · ${place}` : ""}
                </Typography>
            </Box>
        </Box>
    );
}
