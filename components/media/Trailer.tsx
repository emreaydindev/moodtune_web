"use client";
import { Box, ButtonBase, Typography } from "@mui/material";
import PlayCircleFilledRoundedIcon from "@mui/icons-material/PlayCircleFilledRounded";
import { useState } from "react";

/** Click-to-load YouTube trailer, so no YouTube scripts or cookies load until someone asks for them. */
export default function Trailer({ videoKey, title }: { videoKey: string; title: string }) {
    const [playing, setPlaying] = useState(false);
    return (
        <Box sx={{ position: "relative", aspectRatio: "16 / 9", borderRadius: 3, overflow: "hidden", bgcolor: "#000" }}>
            {playing ? (
                <iframe
                    src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoKey)}?autoplay=1&rel=0`}
                    title={`${title} trailer`}
                    allow="autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                    style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }}
                />
            ) : (
                <ButtonBase
                    onClick={() => setPlaying(true)}
                    aria-label={`Play ${title} trailer`}
                    sx={{
                        position: "absolute",
                        inset: 0,
                        backgroundImage: `url(https://i.ytimg.com/vi/${encodeURIComponent(videoKey)}/hqdefault.jpg)`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                        flexDirection: "column",
                        color: "#fff",
                    }}
                >
                    <Box sx={{ position: "absolute", inset: 0, bgcolor: "rgba(0,0,0,0.35)" }} />
                    <PlayCircleFilledRoundedIcon sx={{ fontSize: 72, position: "relative" }} />
                    <Typography sx={{ position: "relative", fontWeight: 700 }}>Play trailer</Typography>
                </ButtonBase>
            )}
        </Box>
    );
}
