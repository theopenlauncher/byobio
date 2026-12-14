import type { Metadata } from "next";

/**
 * The official BYObio favicon set, served from /public. Set on the root layout
 * so every route gets it; a user's page swaps it for their custom favicon.
 */
export const DEFAULT_ICONS: Metadata["icons"] = {
  icon: [
    { url: "/icon.svg", type: "image/svg+xml" },
    { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
  ],
  shortcut: "/favicon.ico",
  apple: { url: "/apple-icon.png", sizes: "180x180" },
};
