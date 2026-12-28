import "../globals.css";
import ThemeRegistry from "@/components/ThemeRegistery";
import { AuthStack } from "./components/AuthStack";
import { AuthContainer } from "./components/AuthContainer";
import Logo from "@/components/Logo";
import { Dancing_Script } from "next/font/google";
import { Metadata } from "next";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    template: "%s | MoodTune",
    default: "Auth | MoodTune",
  },
};

const dancingScript = Dancing_Script({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-dancing-script",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${dancingScript.variable}`}>
      <body>
        <ThemeRegistry>
          <AuthStack>
            <AuthContainer>
              <div id="logo-container">
                <Logo />
                <div className="h-4" />
              </div>
              {children}
            </AuthContainer>
          </AuthStack>
        </ThemeRegistry>
      </body>
    </html>
  );
}
