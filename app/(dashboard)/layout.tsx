import type { Metadata } from "next";
import "../globals.css";
import ThemeRegistry from "@/components/ThemeRegistery";
import TopBar from "./components/TopBar";
import Navigation from "./components/Navigation";
import { SITE_URL } from "@/lib/site";
import { fontVariables } from "@/lib/fonts";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    template: "%s | MoodTune",
    default: "Dashboard | MoodTune",
  },
  description: "Movies and series picked for your mood and the weather outside.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  return (
    <html lang="en" className={`h-full ${fontVariables}`}>
      <body className="min-h-screen antialiased">
        <ThemeRegistry>
          <div className="flex flex-col h-screen w-full overflow-hidden">
            <TopBar />
            <main className="flex-1 overflow-y-auto">
              <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-8 pt-4 pb-16">
                { children }
              </div>
            </main>
            <Navigation />
          </div>
        </ThemeRegistry>
      </body>
    </html>
  );
}
