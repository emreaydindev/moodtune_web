import { Button, Stack } from "@mui/material";

export default function StepNav({ onBack, onNext, nextLabel, nextDisabled = false }: { onBack: () => void; onNext: () => void; nextLabel: string; nextDisabled?: boolean }) {
    return (
        <Stack direction="row" spacing={1.5} sx={{ pt: 1 }}>
            <Button fullWidth variant="outlined" color="inherit" onClick={onBack} sx={{ py: 1.1 }}>
                Back
            </Button>
            <Button fullWidth variant="contained" onClick={onNext} disabled={nextDisabled} sx={{ py: 1.1 }}>
                {nextLabel}
            </Button>
        </Stack>
    );
}
