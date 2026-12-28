"use client";
import {
    Alert,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    FormControlLabel,
    MenuItem,
    Snackbar,
    Stack,
    Switch,
    TextField,
    Typography,
    useTheme,
} from "@mui/material";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import FileUploadOutlinedIcon from "@mui/icons-material/FileUploadOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { useRef, useState } from "react";
import { GenrePicker, PlatformPicker, REGIONS } from "@/components/preferences/Pickers";
import LocationPicker from "@/components/preferences/LocationPicker";
import { useColorMode } from "@/context/ThemeContext";
import { exportGuestData, importGuestData, resetGuestData, updatePreferences, useHydrated, usePreferences } from "@/lib/store";

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
    return (
        <Box component="section" sx={{ p: { xs: 2, md: 3 }, borderRadius: 4, bgcolor: "surfaceContainerLow", border: "1px solid", borderColor: "divider" }}>
            <Typography variant="h6" component="h2" sx={{ fontWeight: 800 }}>
                {title}
            </Typography>
            {hint && (
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {hint}
                </Typography>
            )}
            <Box sx={{ mt: hint ? 0 : 2 }}>{children}</Box>
        </Box>
    );
}

export default function SettingsContent() {
    const hydrated = useHydrated();
    const [prefs] = usePreferences();
    const theme = useTheme();
    const { toggleColorMode } = useColorMode();
    const [confirmReset, setConfirmReset] = useState(false);
    const [toast, setToast] = useState<string | null>(null);
    const fileInput = useRef<HTMLInputElement>(null);

    if (!hydrated) return null;

    const regionKnown = REGIONS.some((r) => r.code === prefs.region);

    const download = () => {
        const blob = new Blob([exportGuestData()], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `moodtune-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const upload = async (file: File) => {
        try {
            importGuestData(await file.text());
            setToast("Your data was restored.");
        } catch {
            setToast("That file isn't a MoodTune export.");
        }
    };

    return (
        <Stack spacing={3} sx={{ maxWidth: 880 }}>
            <Box>
                <Typography variant="h4" component="h1" sx={{ fontFamily: "Sora", fontWeight: 800 }}>
                    Settings
                </Typography>
                <Typography color="text.secondary">Changes save straight away, in this browser.</Typography>
            </Box>

            <Alert severity="info" sx={{ borderRadius: 3 }}>
                You&apos;re using MoodTune as a guest. Accounts that sync across devices are coming soon.
            </Alert>

            <Section title="About you">
                <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                    <TextField label="Name" value={prefs.name} onChange={(e) => updatePreferences({ name: e.target.value })} fullWidth />
                    <TextField
                        label="Email (optional)"
                        type="email"
                        value={prefs.email}
                        onChange={(e) => updatePreferences({ email: e.target.value })}
                        helperText="Only kept here, so we can set up your account later."
                        fullWidth
                    />
                </Stack>
            </Section>

            <Section title="Favourite genres" hint="These nudge every suggestion, whatever your mood.">
                <GenrePicker value={prefs.favoriteGenres} onChange={(favoriteGenres) => updatePreferences({ favoriteGenres })} />
            </Section>

            <Section title="Streaming services" hint="Pick yours to see what you can watch right away.">
                <Stack spacing={2}>
                    <TextField
                        select
                        size="small"
                        label="Your country"
                        value={prefs.region}
                        onChange={(e) => updatePreferences({ region: e.target.value })}
                        sx={{ maxWidth: 280 }}
                    >
                        {!regionKnown && <MenuItem value={prefs.region}>{prefs.region}</MenuItem>}
                        {REGIONS.map((r) => (
                            <MenuItem key={r.code} value={r.code}>
                                {r.name}
                            </MenuItem>
                        ))}
                    </TextField>
                    <PlatformPicker value={prefs.favoritePlatforms} onChange={(favoritePlatforms) => updatePreferences({ favoritePlatforms })} />
                    <FormControlLabel
                        control={<Switch checked={prefs.onlyMyPlatforms} onChange={(e) => updatePreferences({ onlyMyPlatforms: e.target.checked })} />}
                        label="Only suggest titles on my services"
                    />
                </Stack>
            </Section>

            <Section title="Weather location" hint="Used to read the weather outside. Rounded to about 1 km and never sent to us.">
                <LocationPicker
                    value={prefs.location}
                    onChange={(location, countryCode) =>
                        updatePreferences({ location, ...(countryCode && !prefs.onboarded ? { region: countryCode } : {}) })
                    }
                />
            </Section>

            <Section title="Appearance">
                <FormControlLabel
                    control={<Switch checked={theme.palette.mode === "dark"} onChange={toggleColorMode} />}
                    label="Dark mode"
                />
            </Section>

            <Section title="Your data" hint="Everything stays in this browser. Download a copy to move it to another device.">
                <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
                    <Button variant="outlined" startIcon={<FileDownloadOutlinedIcon />} onClick={download}>
                        Export my data
                    </Button>
                    <Button variant="outlined" startIcon={<FileUploadOutlinedIcon />} onClick={() => fileInput.current?.click()}>
                        Import a backup
                    </Button>
                    <input
                        ref={fileInput}
                        type="file"
                        accept="application/json,.json"
                        hidden
                        onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) void upload(f);
                            e.target.value = "";
                        }}
                    />
                    <Box sx={{ flexGrow: 1 }} />
                    <Button color="error" startIcon={<DeleteOutlineIcon />} onClick={() => setConfirmReset(true)}>
                        Reset everything
                    </Button>
                </Stack>
            </Section>

            <Dialog open={confirmReset} onClose={() => setConfirmReset(false)}>
                <DialogTitle>Reset MoodTune?</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        This removes your preferences, watchlist, watched list and favourites from this browser. Export first if you want to keep
                        them.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setConfirmReset(false)}>Cancel</Button>
                    <Button
                        color="error"
                        variant="contained"
                        onClick={() => {
                            resetGuestData();
                            setConfirmReset(false);
                            setToast("Everything was reset.");
                        }}
                    >
                        Reset
                    </Button>
                </DialogActions>
            </Dialog>

            <Snackbar open={!!toast} autoHideDuration={3000} onClose={() => setToast(null)} message={toast} />
        </Stack>
    );
}
