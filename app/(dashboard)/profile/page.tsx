import { Metadata } from "next";
import ProfileContent from "./content";

export const metadata: Metadata = {
    title: "Profile",
};

export default function Page() {
    return <ProfileContent />;
}
