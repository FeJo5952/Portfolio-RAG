import type { Metadata } from "next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { SiteHeader } from "@/components/site-header";
import "@fontsource-variable/instrument-sans";
import "./globals.css";

export const metadata: Metadata = {
  title: "Felix John — Data, software & applied ML",
  description: "Explore Felix John's projects, Python contributions, professional experience, and technical learning. Ask the portfolio assistant for the details.",
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><SiteHeader />{children}<SpeedInsights /></body></html>;
}
