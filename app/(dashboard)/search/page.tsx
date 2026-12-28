import { Metadata } from "next";
import { Suspense } from "react";
import SearchContent from "./content";

export const metadata: Metadata = {
    title: "Search",
    robots: { index: false },
};

export default function Page() {
    return (
        <Suspense>
            <SearchContent />
        </Suspense>
    );
}
