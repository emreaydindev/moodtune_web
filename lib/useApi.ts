"use client";
import { useEffect, useState } from "react";
import type { ApiError } from "./types";

export interface ApiState<T> {
    data: T | null;
    error: ApiError | null;
    loading: boolean;
}

export async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
    const res = await fetch(url, { signal });
    const body = await res.json().catch(() => ({ error: "Unexpected response" }));
    if (!res.ok) throw body as ApiError;
    return body as T;
}

/** Fetches `url` whenever it changes. Pass null to skip. */
export function useApi<T>(url: string | null): ApiState<T> {
    const [state, setState] = useState<ApiState<T>>({ data: null, error: null, loading: !!url });

    useEffect(() => {
        if (!url) return;
        const controller = new AbortController();
        // eslint-disable-next-line react-hooks/set-state-in-effect -- loading flag for a new request
        setState((s) => ({ ...s, loading: true, error: null }));
        getJson<T>(url, controller.signal)
            .then((data) => setState({ data, error: null, loading: false }))
            .catch((error) => {
                if (controller.signal.aborted) return;
                setState({ data: null, error: error as ApiError, loading: false });
            });
        return () => controller.abort();
    }, [url]);

    return state;
}
