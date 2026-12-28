import type { Metadata } from "next";
import "../globals.css";
import ThemeRegistry from "@/components/ThemeRegistery";
import Navigation from "./components/Navigation";
import Header from "./components/Header";
import { SITE_URL } from "@/lib/site";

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
    <html lang="en" className="h-full"> 
      <body className="min-h-screen antialiased">
        <ThemeRegistry>
          <div className="flex flex-col-reverse sm:flex-row h-screen w-full overflow-hidden">            
            <Navigation />

            <div className="flex flex-col flex-1 min-w-0 h-full">
              <Header />
              
              <main className="flex-1 overflow-y-auto p-4 sm:p-6">
                { children }
              </main>
            </div>

          </div>
        </ThemeRegistry>
      </body>
    </html>
  );
}