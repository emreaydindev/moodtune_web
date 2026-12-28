import { Box, Typography } from "@mui/material";

/** Shared heading for the sign-up steps: "Step 2 of 4", a title and one line of help. */
export default function StepHeader({ step, title, hint }: { step?: number; title: string; hint?: string }) {
    return (
        <Box>
            {step && (
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    Step {step} of 4
                </Typography>
            )}
            <Typography variant="h4" component="h1">
                {title}
            </Typography>
            {hint && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    {hint}
                </Typography>
            )}
        </Box>
    );
}
