"use client";
import { Alert, AlertTitle } from "@mui/material";
import type { ApiError } from "@/lib/types";

export default function ApiErrorNotice({ error }: { error: ApiError }) {
    if (error.code === "missing_key") {
        return (
            <Alert severity="warning" sx={{ borderRadius: 3 }}>
                <AlertTitle>Movie data isn&apos;t connected yet</AlertTitle>
                Add a free TMDB key as <code>TMDB_API_KEY</code> in <code>.env.local</code> (or in your hosting
                settings) and restart the app. The README explains how to get one.
            </Alert>
        );
    }
    return (
        <Alert severity="error" sx={{ borderRadius: 3 }}>
            Couldn&apos;t load titles right now. {error.error}
        </Alert>
    );
}
