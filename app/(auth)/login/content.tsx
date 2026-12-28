"use client";

import { Alert, Button, Container, Stack, Typography, useTheme } from "@mui/material";
import Link from "next/link";
import AuthNavigatorLink from "../components/AuthNavigatorLink";
import { useHydrated, usePreferences } from "@/lib/store";

/*
 * Guest mode: there is no account backend yet, so "Sign in" explains that and
 * lets people carry on with what this browser already knows about them.
 * The email/password form comes back when accounts exist.
 */
export default function Page() {

  const theme = useTheme();
  const hydrated = useHydrated();
  const [prefs] = usePreferences();
  const returning = hydrated && prefs.onboarded;

  return (
    <Container maxWidth="xs" disableGutters>
      <Stack spacing={2.5} sx={{ maxWidth: '321px', minWidth: { xs: '214px', sm: '267px', md: '321px' } }}>

        <Typography
          variant="h3"
          sx={{
            fontFamily: 'var(--font-dancing-script), cursive',
            alignSelf: 'flex-start',
            fontWeight: 'bold',
          }}
        >
          {returning ? `Welcome back${prefs.name ? `, ${prefs.name.split(" ")[0]}` : ""}` : "Sign In"}
        </Typography>

        <Alert severity="info">
          Accounts are coming soon. Until then, MoodTune keeps your taste, watchlist and settings in this browser, no password needed.
        </Alert>

        <Button
          variant="contained"
          fullWidth
          component={Link}
          href={returning ? "/browse" : "/register"}
          sx={{ fontWeight: 'bold', py: 1.3, fontSize: '1rem' }}
        >
          {returning ? "Continue" : "Get started"}
        </Button>

        {!returning && (
          <Button variant="outlined" fullWidth component={Link} href="/browse" sx={{ fontWeight: 'bold', py: 1.3, fontSize: '1rem' }}>
            Just browse
          </Button>
        )}

        <Stack spacing={1.5} sx={{ width: '100%', mt: 2.5 }}>
          <AuthNavigatorLink
            theme={theme}
            link="/settings"
            prefixText="Moving from another device?"
            linkText="Import a backup"
          />
        </Stack>
      </Stack>
    </Container>
  );

}
