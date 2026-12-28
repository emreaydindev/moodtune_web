import type { RegisterState, StepProps } from "../types";
import { Alert, Button, Stack, Theme, Typography } from "@mui/material";
import { SigningInput } from "../../components/SigningInput";
import { useCallback, useState } from "react";

export default function Step1({ 
    theme, changeStep, userState, setUserState
} : { 
    theme: Theme, changeStep: StepProps["changeStep"], userState: RegisterState, setUserState: StepProps["setUserState"]
}) {

    const handleNameChange = useCallback((val: string) => {
        setUserState({...userState, "name": val})
    }, [userState, setUserState]);

    const handleEmailChange = useCallback((val: string) => {
        setUserState({...userState, "email": val})
    }, [userState, setUserState]);

    const [error, setError] = useState<string | null>(null);

    function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!userState.name.trim()) {
            setError("Tell us what to call you.");
            return;
        }
        const email = userState.email.trim();
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setError("That email doesn't look right. You can also leave it empty.");
            return;
        }
        setError(null);
        changeStep(1);
    }

    return (
        <Stack spacing={2.5}>
            <Typography
                variant="h3"
                sx={{
                    fontFamily: 'var(--font-dancing-script), cursive',
                    alignSelf: 'flex-start',
                    fontWeight: 'bold',
                }}
            >
                Sign Up
            </Typography>

            <Alert severity="info" sx={{ maxWidth: '321px' }}>
                Accounts are coming soon. For now, your answers are saved in this browser.
            </Alert>


            <Stack
                component="form"
                onSubmit={handleSubmit}
                spacing={2}
                sx={{
                    width: '100%',
                    maxWidth: '321px',
                    minWidth: { xs: '214px', sm: '267px', md: '321px' },
                    alignItems: 'stretch'
                }}
            >

                <SigningInput
                    theme={theme}
                    name="name"
                    type="text"
                    label="Name"
                    value={userState.name}
                    setValue={handleNameChange}
                />

                <SigningInput
                    theme={theme}
                    name="email"
                    type="email"
                    label="Email (optional)"
                    value={userState.email}
                    setValue={handleEmailChange}
                    required={false}
                />


                <Button
                    variant="contained"
                    fullWidth
                    type="submit"
                    sx={{ fontWeight: 'bold', py: 1.3, fontSize: '1rem' }}
                >
                    Continue
                </Button>
                {error && <Alert severity="warning">{error}</Alert>}
            </Stack>

        </Stack>
    );
}