import { Metadata } from "next";
import BrowseContent from "./content";

export const metadata: Metadata = {
    title: "For you now",
    description: "Movies and series picked for your mood and the weather outside.",
};

export default function Page() {
    return <BrowseContent />;
}
