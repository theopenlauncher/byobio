import { Metadata } from "next";
import { getPageAdmin } from "@/lib/firebase-admin";
import PublicPageClient from "./PublicPageClient";

interface Props {
  params: Promise<{ username: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  const page = await getPageAdmin(username);
  const appName = process.env.NEXT_PUBLIC_APP_NAME || "BYObio";
  if (!page) {
    return { title: `@${username} — ${appName}`, description: "This page doesn't exist yet." };
  }
  return {
    // A user's custom favicon replaces the BYObio default on their page only.
    ...(page.faviconUrl ? { icons: { icon: page.faviconUrl, shortcut: page.faviconUrl, apple: page.faviconUrl } } : {}),
    title: `${page.title} — ${appName}`,
    description: page.bio || `Check out ${page.title}'s links on ${appName}`,
    openGraph: {
      title: `${page.title} — ${appName}`,
      description: page.bio || `Check out ${page.title}'s links on ${appName}`,
    },
  };
}

// updatedAt and other Firestore Timestamps are stripped automatically
// in getPageAdmin — no manual serialization needed here
export default async function UserPage({ params }: Props) {
  const { username } = await params;
  const page = await getPageAdmin(username);
  return <PublicPageClient page={page} username={username} />;
}
