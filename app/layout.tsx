import type { Metadata, Viewport } from "next";
import "@fontsource/mukta/400.css";
import "@fontsource/mukta/600.css";
import "@fontsource/mukta/800.css";
import "@fontsource/jetbrains-mono/400.css";
import "./globals.css";
import { TabBar } from "@/components/TabBar";
import { ThemeSwitch } from "@/components/ThemeSwitch";
import { TimerProvider } from "@/components/Timer";
import { THEME_SCRIPT } from "@/lib/theme-script";
import Link from "next/link";

export const metadata: Metadata = {
  title: { default: "100-day roadmap", template: "%s | 100-day roadmap" },
  description: "A daily plan of lessons, DSA, SQL and job applications.",
  robots: { index: false },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The script sets data-theme before React starts, so the html tag differs from the server's on purpose.
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} /></head>
      <body>
        <div className="topbar"><div className="wrap">
          <Link href="/" className="brand">Roadmap</Link>
          <ThemeSwitch />
        </div></div>
        <TimerProvider>{children}<TabBar /></TimerProvider>
      </body>
    </html>
  );
}
