import { Metadata } from "next";
import SettingsContent from "./content";

export const metadata: Metadata = {
    title: "Settings",
};

export default function Page() {
    return <SettingsContent />;
}
