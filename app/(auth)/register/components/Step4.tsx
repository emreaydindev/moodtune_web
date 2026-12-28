import type { RegisterState, StepProps } from "../types";
import { Button, Stack } from "@mui/material";
import { useRouter } from "next/navigation";
import LocationPicker from "@/components/preferences/LocationPicker";
import { updatePreferences, type SavedLocation } from "@/lib/store";
import StepHeader from "../../components/StepHeader";
import StepNav from "./StepNav";

export default function Step4({
    changeStep, userState, setUserState
}: {
    changeStep: StepProps["changeStep"], userState: RegisterState, setUserState: StepProps["setUserState"]
}) {
    const router = useRouter();
    const { lat, lng } = userState.location;
    const location: SavedLocation | null = lat !== null && lng !== null ? { lat, lng, label: userState.locationLabel } : null;

    // Guest mode: the answers are saved in this browser. When accounts exist,
    // this is where the sign-up request goes.
    const finish = (withLocation: boolean) => {
        updatePreferences({
            name: userState.name.trim(),
            email: userState.email.trim(),
            favoriteGenres: userState.favoriteGenres,
            favoritePlatforms: userState.favoritePlatforms,
            location: withLocation ? location : null,
            ...(withLocation && userState.countryCode ? { region: userState.countryCode } : {}),
            onlyMyPlatforms: userState.favoritePlatforms.length > 0,
            onboarded: true,
        });
        router.push("/browse");
    };

    return (
        <Stack spacing={3} sx={{ width: '100%' }}>
            <StepHeader
                step={4}
                title="Where are you?"
                hint="MoodTune reads the weather there to match your picks. The location stays in this browser."
            />
            <LocationPicker
                value={location}
                onChange={(loc, countryCode) =>
                    setUserState({
                        ...userState,
                        location: { lat: loc?.lat ?? null, lng: loc?.lng ?? null },
                        locationLabel: loc?.label,
                        countryCode,
                    })
                }
            />
            <StepNav onBack={() => changeStep(-1)} onNext={() => finish(true)} nextLabel="Start watching" nextDisabled={!location} />
            <Button color="inherit" onClick={() => finish(false)} sx={{ alignSelf: 'center', color: 'text.secondary' }}>
                Skip for now
            </Button>
        </Stack>
    );
}
