import type { MetadataRoute } from "next";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: SITE_NAME,
        short_name: SITE_NAME,
        description: SITE_DESCRIPTION,
        start_url: "/browse",
        display: "standalone",
        background_color: "#101418",
        theme_color: "#228CDB",
        icons: [{ src: "/logo_gradient.svg", sizes: "any", type: "image/svg+xml" }],
    };
}
