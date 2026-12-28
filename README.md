# MoodTune

**What to watch for your mood and the weather outside.**

MoodTune is the web app of the MoodTune project. Tell it how you feel, let it read the weather where you are, and it picks movies and series that fit, on the streaming services you already have. No account needed: everything you set stays in your browser.

## Features

- **For you now** (`/browse`): pick one of eight moods; MoodTune blends it with the live weather, the time of day and your favourite genres, explains why ("Rainy night + cozy mood → Mystery, Romance, Family"), and lets you shuffle, switch between movies and series, and limit results to your own services.
- **Trending** (`/trending`): what's popular today or this week, for movies, series or both.
- **Title pages** (`/title/movie/603`): trailer, cast, rating, runtime, where to stream, rent or buy in your country, and more like this.
- **Library** (`/library`): watchlist, watched and favourites, with sorting and a "Surprise me" button.
- **Search** from the header, across movies and series.
- **Profile and settings**: favourite genres, streaming services, country, weather location (shared or typed as a city), dark mode, export/import of your data, and reset.
- **Sign-up flow** (`/register`): four quick steps that set up your taste. Accounts are not built yet, so this runs in guest mode.
- SEO metadata, Open Graph image, sitemap, robots and a web app manifest.

## Getting started

```bash
npm install
cp .env.example .env.local   # then add your TMDB key
npm run dev
```

Open http://localhost:3000.

### Getting a TMDB key

1. Create a free account at [themoviedb.org](https://www.themoviedb.org/).
2. Go to **Settings → API** and request a developer key.
3. Put either the **API Key** or the **API Read Access Token** in `TMDB_API_KEY`.

The key is only read on the server (`lib/tmdb.ts`), behind the routes in `app/api/tmdb/*`, so it never reaches the browser. Weather and city search use [Open-Meteo](https://open-meteo.com/), which needs no key.

### Environment variables

| Name | Needed | What it's for |
| --- | --- | --- |
| `TMDB_API_KEY` | Yes | Movie and series data |
| `NEXT_PUBLIC_SITE_URL` | For production | Canonical URL for the sitemap and social cards |

## How the mood engine works

`lib/mood.ts` gives every mood and every weather condition a set of genre weights. It adds them up with a small bonus at night and for your favourite genres, takes the top three genres, and asks TMDB's discover endpoint for popular, well-rated titles in any of them (optionally only on your services in your country). It is plain data, so tuning it is a matter of changing numbers.

## Project structure

```
app/
  (home)/        landing page, privacy page, social card
  (auth)/        sign-up flow and sign-in page (guest mode)
  (dashboard)/   browse, trending, library, profile, settings, search, title/[type]/[id]
  api/tmdb/      server routes that call TMDB
components/
  media/         posters, grids, mood picker, weather card, trailer, where-to-watch
  preferences/   genre, platform and location pickers
lib/
  tmdb.ts        TMDB client (server only)
  mood.ts        mood + weather → genres
  weather.ts     Open-Meteo weather and city search
  store.ts       guest-mode storage for preferences and library
```

## Roadmap

- Real accounts and syncing with the MoodTune mobile app (the sign-up flow already collects everything an account needs).
- Learning from what you watch and favourite.
- Sharing a pick with friends.

## Credits

This product uses the TMDB API but is not endorsed or certified by TMDB. Streaming availability comes from JustWatch via TMDB. Weather data by Open-Meteo.
