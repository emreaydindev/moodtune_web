/** Public URL of the deployed site, used for canonical links, the sitemap and social cards. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export const SITE_NAME = "MoodTune";
export const SITE_TAGLINE = "What to watch for your mood and the weather outside";
export const SITE_DESCRIPTION =
    "MoodTune picks movies and series for how you feel and the weather where you are, on the streaming services you already have. Free, no account needed.";
