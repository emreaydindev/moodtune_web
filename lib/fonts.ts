import { Inter, Sora } from "next/font/google";

export const sora = Sora({ subsets: ["latin", "latin-ext"], weight: ["500", "600", "700"], variable: "--font-sora", display: "swap" });
export const inter = Inter({ subsets: ["latin", "latin-ext"], variable: "--font-inter", display: "swap" });

export const fontVariables = `${sora.variable} ${inter.variable}`;
