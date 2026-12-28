"use client";
import { Box, Button, Container, Stack, Typography } from "@mui/material";
import Link from "next/link";
import { useEffect, useState } from "react";
import { STATIC_DARK_POSTERS } from "@/common/static_poster_data";

const STEPS = [
  { n: "1", title: "Share your weather", desc: "Allow your location or type a city. MoodTune reads the current weather there." },
  { n: "2", title: "Pick a mood", desc: "Calm, tense, romantic, curious. Or skip it and let the weather set the tone." },
  { n: "3", title: "Press play", desc: "Get one strong pick and a few rows to browse, on the services you already have." },
];

const FEATURES = [
  { title: "Picks that explain themselves", desc: "Every suggestion says why: a rainy night and a calm mood, for example." },
  { title: "Only what you can watch", desc: "Choose your streaming services and country, and MoodTune sticks to them." },
  { title: "A watchlist that stays yours", desc: "Save, mark as watched and favourite. It all lives in your browser, with an export button." },
  { title: "Trailers and where to watch", desc: "Each title page has the trailer, the cast and every place to stream, rent or buy it." },
];

export default function Page() {
  const posters = STATIC_DARK_POSTERS;
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % posters.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [posters.length]);

  return (
    <Box sx={{ bgcolor: 'background.default', color: 'text.primary' }}>
      <section id="hero">
        <Box sx={{ position: 'relative', minHeight: { xs: 520, md: 620 }, display: 'flex', alignItems: 'flex-end', overflow: 'hidden', bgcolor: '#0E0E10' }}>
          {posters.map((url, index) => (
            <Box
              key={url}
              aria-hidden
              sx={{
                position: 'absolute',
                inset: 0,
                backgroundImage: `url(${url})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center 25%',
                transition: 'opacity 1.5s ease-in-out',
                opacity: currentIndex === index ? 1 : 0,
              }}
            />
          ))}
          <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(14,14,16,.92) 0%, rgba(14,14,16,.7) 50%, rgba(14,14,16,.3) 100%), linear-gradient(0deg, rgba(14,14,16,1) 0%, rgba(14,14,16,0) 40%)' }} />

          <Container maxWidth="lg" sx={{ position: 'relative', pb: { xs: 6, md: 10 }, color: '#F4F2EE' }}>
            <Box sx={{ maxWidth: 640 }}>
              <Typography variant="h1" sx={{ fontSize: { xs: 40, md: 64 }, mb: 2.5 }}>
                What to watch, for the weather outside and the mood you&apos;re in.
              </Typography>
              <Typography sx={{ fontSize: { xs: 16, md: 18 }, lineHeight: 1.6, opacity: 0.8, mb: 4, maxWidth: 520 }}>
                MoodTune reads your local weather, asks how you feel, and picks movies and series on the services you already have. Free, and no account needed.
              </Typography>
              <Stack direction="row" spacing={1.5}>
                <Button variant="contained" size="large" component={Link} href="/register" sx={{ bgcolor: '#F4F2EE', color: '#141416', '&:hover': { bgcolor: '#fff' } }}>
                  Get started
                </Button>
                <Button size="large" component={Link} href="/browse" sx={{ color: '#F4F2EE', '&:hover': { bgcolor: 'rgba(255,255,255,0.08)' } }}>
                  Open the app
                </Button>
              </Stack>
            </Box>
          </Container>
        </Box>
      </section>

      <section id="howitworks">
        <Container maxWidth="lg" sx={{ py: { xs: 8, md: 12 } }}>
          <Typography variant="h3" component="h2" sx={{ mb: 6, maxWidth: 560 }}>
            How it works
          </Typography>
          <Box sx={{ display: 'grid', gap: { xs: 4, md: 6 }, gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' } }}>
            {STEPS.map((s) => (
              <Box key={s.n} sx={{ borderTop: '1px solid', borderColor: 'divider', pt: 3 }}>
                <Typography color="text.secondary" sx={{ fontFamily: 'var(--font-sora), Sora, sans-serif', mb: 2 }}>
                  {s.n}
                </Typography>
                <Typography variant="h5" component="h3" sx={{ mb: 1 }}>
                  {s.title}
                </Typography>
                <Typography color="text.secondary" sx={{ lineHeight: 1.7 }}>
                  {s.desc}
                </Typography>
              </Box>
            ))}
          </Box>
        </Container>
      </section>

      <section id="features">
        <Container maxWidth="lg" sx={{ pb: { xs: 8, md: 12 } }}>
          <Typography variant="h3" component="h2" sx={{ mb: 6, maxWidth: 560 }}>
            What you get
          </Typography>
          <Box sx={{ display: 'grid', columnGap: 6, rowGap: 5, gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' } }}>
            {FEATURES.map((f) => (
              <Box key={f.title}>
                <Typography variant="h6" component="h3" sx={{ mb: 0.75 }}>
                  {f.title}
                </Typography>
                <Typography color="text.secondary" sx={{ lineHeight: 1.7, maxWidth: 480 }}>
                  {f.desc}
                </Typography>
              </Box>
            ))}
          </Box>
        </Container>
      </section>

      <section id="cta">
        <Container maxWidth="lg" sx={{ pb: { xs: 10, md: 14 } }}>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={3}
            sx={{ justifyContent: 'space-between', alignItems: { md: 'center' }, p: { xs: 4, md: 6 }, borderRadius: 2, bgcolor: 'surfaceContainer' }}
          >
            <Box>
              <Typography variant="h4" component="h2" sx={{ mb: 1 }}>
                Find tonight&apos;s pick in under a minute.
              </Typography>
              <Typography color="text.secondary">No account, no card. Your answers stay in your browser.</Typography>
            </Box>
            <Button variant="contained" size="large" component={Link} href="/register" sx={{ flexShrink: 0 }}>
              Get started
            </Button>
          </Stack>
        </Container>
      </section>
    </Box>
  );
}
