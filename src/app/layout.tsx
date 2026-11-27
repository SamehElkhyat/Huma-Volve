import type { Metadata, Viewport } from "next";
import { Inter, Rubik } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const rubik = Rubik({ subsets: ["latin"], variable: "--font-rubik", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Collabspace", template: "%s · Collabspace" },
  description: "AI-powered project collaboration and management platform.",
  applicationName: "Collabspace",
  openGraph: {
    title: "Collabspace",
    description: "AI-powered project collaboration and management platform.",
    type: "website",
    siteName: "Collabspace",
  },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#005AFB" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${rubik.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
