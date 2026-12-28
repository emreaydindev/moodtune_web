import type { RegisterState, StepProps } from "../types";
import { Box, Stack } from "@mui/material";
import { GenrePicker } from "@/components/preferences/Pickers";
import StepHeader from "../../components/StepHeader";
import StepNav from "./StepNav";

export default function Step2({
    changeStep, userState, setUserState
}: {
    changeStep: StepProps["changeStep"], userState: RegisterState, setUserState: StepProps["setUserState"]
}) {
    const count = userState.favoriteGenres.length;
    return (
        <Stack spacing={3} sx={{ width: '100%' }}>
            <StepHeader step={2} title="What do you like?" hint="Pick a few genres. They nudge every suggestion." />
            <Box sx={{ maxHeight: 360, overflowY: 'auto' }}>
                <GenrePicker value={userState.favoriteGenres} onChange={(favoriteGenres) => setUserState({ ...userState, favoriteGenres })} />
            </Box>
            <StepNav onBack={() => changeStep(-1)} onNext={() => changeStep(1)} nextLabel={count ? `Continue with ${count}` : "Skip"} />
        </Stack>
    );
}
