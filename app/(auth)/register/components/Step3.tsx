import type { RegisterState, StepProps } from "../types";
import { Box, Stack } from "@mui/material";
import { PlatformPicker } from "@/components/preferences/Pickers";
import StepHeader from "../../components/StepHeader";
import StepNav from "./StepNav";

export default function Step3({
    changeStep, userState, setUserState
}: {
    changeStep: StepProps["changeStep"], userState: RegisterState, setUserState: StepProps["setUserState"]
}) {
    const count = userState.favoritePlatforms.length;
    return (
        <Stack spacing={3} sx={{ width: '100%' }}>
            <StepHeader step={3} title="Where do you watch?" hint="Pick your streaming services and MoodTune can stick to them." />
            <Box sx={{ maxHeight: 360, overflowY: 'auto' }}>
                <PlatformPicker value={userState.favoritePlatforms} onChange={(favoritePlatforms) => setUserState({ ...userState, favoritePlatforms })} />
            </Box>
            <StepNav onBack={() => changeStep(-1)} onNext={() => changeStep(1)} nextLabel={count ? `Continue with ${count}` : "Skip"} />
        </Stack>
    );
}
