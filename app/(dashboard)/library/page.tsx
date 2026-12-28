import { Metadata } from "next";
import LibraryContent from "./content";

export const metadata: Metadata = {
    title: "Library",
};

export default function Page() {
    return <LibraryContent />;
}
