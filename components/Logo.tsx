import { Box, Link, Typography } from "@mui/material";
import Image from "next/image";

const Logo = () => {
    return (
        <Box
            id="logo"
            className="select-none"
            component={Link}
            href="/"
            sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                textDecoration: 'none',
                                color: 'text.primary',
            }}
        >
            <Image src="/logo_gradient.svg" alt="" width={28} height={28} />
            <Typography
                variant="h6"
                sx={{
                    fontFamily: 'var(--font-sora), Sora, sans-serif',
                    fontWeight: 600,
                    fontSize: 18,
                    letterSpacing: '-0.02em',
                }}
            >
                MoodTune
            </Typography>
        </Box>
    );
}

export default Logo;