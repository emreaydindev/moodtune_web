import { Container, Stack, Typography } from "@mui/material";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Privacy",
    description: "What MoodTune keeps, where it keeps it, and who it talks to.",
};

const SECTIONS: { title: string; body: string }[] = [
    {
        title: "What we keep",
        body: "Your name, optional email, favourite genres, streaming services, country, last mood, watchlist, watched list and favourites. You type or pick all of it yourself.",
    },
    {
        title: "Where it lives",
        body: "In your browser's local storage, on your device. MoodTune has no accounts yet, so none of it is sent to a MoodTune server. Clearing your browser data, or using Reset everything in Settings, removes it.",
    },
    {
        title: "Your location",
        body: "If you share it, MoodTune rounds it to about 1 km and uses it only to ask Open-Meteo for the current weather. You can type a city instead, or skip it.",
    },
    {
        title: "Services we call",
        body: "Movie and series data comes from TMDB, through our own server so no key is exposed. Weather and city search come from Open-Meteo. Trailers load from YouTube's privacy-enhanced player only when you press play.",
    },
    {
        title: "Moving your data",
        body: "Settings has Export my data, which downloads everything as a file, and Import a backup to restore it on another device.",
    },
];

export default function Page() {
    return (
        <Container maxWidth="md" sx={{ py: { xs: 6, md: 10 } }}>
            <Typography variant="h3" component="h1" sx={{ fontFamily: "Sora", fontWeight: 800, mb: 1 }}>
                Privacy
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 5 }}>
                The short version: what you tell MoodTune stays on your device.
            </Typography>
            <Stack spacing={4}>
                {SECTIONS.map((s) => (
                    <section key={s.title}>
                        <Typography variant="h6" component="h2" sx={{ fontWeight: 800, mb: 1 }}>
                            {s.title}
                        </Typography>
                        <Typography color="text.secondary" sx={{ lineHeight: 1.8 }}>
                            {s.body}
                        </Typography>
                    </section>
                ))}
            </Stack>
        </Container>
    );
}
