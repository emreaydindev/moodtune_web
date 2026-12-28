import { ImageResponse } from "next/og";
import { SITE_TAGLINE } from "@/lib/site";

export const alt = "MoodTune: what to watch for your mood and the weather";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    padding: 80,
                    background: "linear-gradient(135deg, #0d1b2a 0%, #144974 55%, #3E6837 100%)",
                    color: "white",
                    fontFamily: "sans-serif",
                }}
            >
                <div style={{ display: "flex", fontSize: 32, opacity: 0.8, letterSpacing: 4 }}>MOOD + WEATHER = YOUR NEXT WATCH</div>
                <div style={{ fontSize: 110, fontWeight: 800, marginTop: 24, letterSpacing: -3 }}>MoodTune</div>
                <div style={{ fontSize: 44, marginTop: 12, opacity: 0.9, maxWidth: 900 }}>{SITE_TAGLINE}</div>
            </div>
        ),
        size,
    );
}
