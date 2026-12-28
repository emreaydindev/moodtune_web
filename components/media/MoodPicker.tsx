"use client";
import { Box, ButtonBase, Typography } from "@mui/material";
import { MOODS, type MoodId } from "@/lib/mood";

export default function MoodPicker({ value, onChange }: { value: MoodId | null; onChange: (m: MoodId | null) => void }) {
    return (
        <Box
            role="radiogroup"
            aria-label="How are you feeling?"
            sx={{
                display: "grid",
                gridAutoFlow: { xs: "column", md: "row" },
                gridAutoColumns: { xs: "112px", md: "unset" },
                gridTemplateColumns: { md: "repeat(4, 1fr)", xl: "repeat(8, 1fr)" },
                gap: 1.5,
                overflowX: { xs: "auto", md: "visible" },
                pb: { xs: 1, md: 0 },
            }}
        >
            {MOODS.map((m) => {
                const selected = m.id === value;
                return (
                    <ButtonBase
                        key={m.id}
                        role="radio"
                        aria-checked={selected}
                        onClick={() => onChange(selected ? null : m.id)}
                        sx={{
                            flexDirection: "column",
                            alignItems: "flex-start",
                            textAlign: "left",
                            p: 1.5,
                            borderRadius: 3,
                            border: "2px solid",
                            borderColor: selected ? "primary.main" : "divider",
                            bgcolor: selected ? "primary.container" : "surfaceContainerLow",
                            transition: "all .15s ease",
                            "&:hover": { borderColor: "primary.main" },
                        }}
                    >
                        <Typography component="span" sx={{ fontSize: 28, lineHeight: 1 }} aria-hidden>
                            {m.emoji}
                        </Typography>
                        <Typography component="span" sx={{ fontWeight: 700, mt: 1 }}>
                            {m.label}
                        </Typography>
                        <Typography component="span" variant="caption" color="text.secondary" sx={{ lineHeight: 1.3 }}>
                            {m.blurb}
                        </Typography>
                    </ButtonBase>
                );
            })}
        </Box>
    );
}
