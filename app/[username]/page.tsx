import { Metadata } from "next";
import { getPageAdmin } from "@/lib/firebase-admin";
import PublicPageClient from "./PublicPageClient";

interface Props {
  params: Promise<{ username: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  const page = await getPageAdmin(username);
  const appName = process.env.NEXT_PUBLIC_APP_NAME || "Lynkz";

  if (!page) {
    return {
      title: `@${username} — ${appName}`,
      description: "This page doesn't exist yet.",
    };
  }

  return {
    title: `${page.title} — ${appName}`,
    description: page.bio || `Check out ${page.title}'s links on ${appName}`,
    openGraph: {
      title: `${page.title} — ${appName}`,
      description: page.bio || `Check out ${page.title}'s links on ${appName}`,
    },
  };
}

export default async function UserPage({ params }: Props) {
  const { username } = await params;
  const page = await getPageAdmin(username);

  // Strip non-serializable Firestore timestamp before passing to client
  const serializable = page ? {
    ...page,
    updatedAt: null,
  } : null;

  return <PublicPageClient page={serializable} username={username} />;
}
