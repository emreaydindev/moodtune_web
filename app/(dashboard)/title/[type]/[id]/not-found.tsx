import { Button, Stack, Typography } from "@mui/material";
import Link from "next/link";

export default function NotFound() {
    return (
        <Stack spacing={2} sx={{ alignItems: "center", textAlign: "center", py: 10 }}>
            <Typography variant="h4" component="h1" sx={{ fontFamily: "Sora", fontWeight: 800 }}>
                We couldn&apos;t find that title
            </Typography>
            <Typography color="text.secondary">It may have been removed from TMDB, or the link is wrong.</Typography>
            <Button variant="contained" component={Link} href="/browse">
                Back to your picks
            </Button>
        </Stack>
    );
}
