"use client";
import { Box, ButtonBase, Typography } from "@mui/material";
import { getMood, MOODS, type MoodId } from "@/lib/mood";

/** Moods as plain words. Selecting one again clears it. */
export default function MoodPicker({
    value,
    onChange,
    columns = 4,
}: {
    value: MoodId | null;
    onChange: (m: MoodId | null) => void;
    columns?: number;
}) {
    const selected = getMood(value);
    return (
        <Box>
            <Box
                role="radiogroup"
                aria-label="How are you feeling?"
                sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(4, 1fr)", sm: `repeat(${columns}, 1fr)` }, gap: 0.75 }}
            >
                {MOODS.map((m) => {
                    const active = m.id === value;
                    return (
                        <ButtonBase
                            key={m.id}
                            role="radio"
                            aria-checked={active}
                            title={m.blurb}
                            onClick={() => onChange(active ? null : m.id)}
                            sx={{
                                height: 36,
                                px: 1,
                                borderRadius: 1,
                                fontSize: 13,
                                fontWeight: 500,
                                color: active ? "primary.on" : "text.primary",
                                bgcolor: active ? "primary.main" : "surfaceContainerHigh",
                                transition: "background-color .15s ease",
                                "&:hover": { bgcolor: active ? "primary.main" : "surfaceContainerHighest" },
                            }}
                        >
                            {m.label}
                        </ButtonBase>
                    );
                })}
            </Box>
            <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1, minHeight: 20 }}>
                {selected ? selected.blurb : "Pick how you feel, or leave it to the weather."}
            </Typography>
        </Box>
    );
}
