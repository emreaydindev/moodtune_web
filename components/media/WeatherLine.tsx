"use client";
import { Box, Skeleton, Typography } from "@mui/material";
import { describeWeather, type Weather } from "@/lib/weather";

/** Weather as text only: "18°  Partly cloudy · Arnavutköy". */
export default function WeatherLine({ weather, loading, place }: { weather: Weather | null; loading: boolean; place?: string }) {
    if (loading && !weather) return <Skeleton width={180} height={40} />;
    if (!weather) return null;
    return (
        <Box sx={{ display: "flex", alignItems: "baseline", gap: 1.25, flexWrap: "wrap" }}>
            <Typography component="span" sx={{ fontFamily: "var(--font-sora), Sora, sans-serif", fontSize: 32, fontWeight: 500, letterSpacing: "-0.03em", lineHeight: 1 }}>
                {weather.temperature}°
            </Typography>
            <Typography component="span" sx={{ fontSize: 14 }}>
                {describeWeather(weather)}
            </Typography>
            {place && (
                <Typography component="span" color="text.secondary" sx={{ fontSize: 14 }}>
                    {place}
                </Typography>
            )}
        </Box>
    );
}
