import "../globals.css";
import ThemeRegistry from "@/components/ThemeRegistery";
import { AuthStack } from "./components/AuthStack";
import { AuthContainer } from "./components/AuthContainer";
import Logo from "@/components/Logo";
import { fontVariables } from "@/lib/fonts";
import { Metadata } from "next";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    template: "%s | MoodTune",
    default: "Auth | MoodTune",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={fontVariables}>
      <body>
        <ThemeRegistry>
          <AuthStack>
            <AuthContainer>
              <div id="logo-container" style={{ marginBottom: 24 }}>
                <Logo />
              </div>
              {children}
            </AuthContainer>
          </AuthStack>
        </ThemeRegistry>
      </body>
    </html>
  );
}
