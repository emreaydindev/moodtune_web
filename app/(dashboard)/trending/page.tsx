import { Metadata } from "next";
import TrendingContent from "./content";

export const metadata: Metadata = {
    title: "Trending",
    description: "The movies and series everyone is watching today and this week.",
};

export default function Page() {
    return <TrendingContent />;
}
