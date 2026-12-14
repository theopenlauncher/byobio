import type { Metadata } from "next";
import "./globals.css";
import { DEFAULT_ICONS } from "@/lib/icons";

const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "BYObio";

export const metadata: Metadata = {
  title: `${APP_NAME} — One page for all your links`,
  description: "Create a beautiful link-in-bio page in seconds. No account needed.",
  icons: DEFAULT_ICONS,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
