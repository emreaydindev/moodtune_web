import type { GenreKey } from "@/lib/store";

export interface RegisterState {
    name: string;
    email: string;
    favoriteGenres: GenreKey[];
    favoritePlatforms: number[];
    location: { lat: number | null; lng: number | null };
}

export interface StepProps {
    changeStep: (step: number) => void;
    userState: RegisterState;
    setUserState: (val: RegisterState) => void;
}
