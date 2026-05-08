import { initializeApp, getApps } from "firebase/app";
import { getFirestore, doc, getDoc, setDoc, updateDoc, serverTimestamp } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
export const db = getFirestore(app);

export type ButtonStyle = "rounded" | "pill" | "sharp";
export type ThemeId = "light" | "dark" | "rose" | "sky" | "sage" | "violet" | "peach" | "slate";
export type BgAnimation = "none" | "gradient" | "bubbles" | "mesh" | "wave";

export interface LinkItem {
  id: string;
  title: string;
  url: string;
  active: boolean;
  // Scheduling
  scheduledStart?: string | null; // ISO date string or null
  scheduledEnd?: string | null;
}

export interface PageTheme {
  id: ThemeId;
  bgColor: string;
  cardColor: string;
  textColor: string;
  mutedColor: string;
  accentColor: string;
  buttonStyle: ButtonStyle;
  backgroundType: "solid" | "gradient" | "mesh";
  bgAnimation: BgAnimation;
}

export interface PageData {
  username: string;
  title: string;
  bio: string;
  avatarUrl?: string;
  faviconUrl?: string;
  links: LinkItem[];
  theme: PageTheme;
  hideBranding?: boolean;
  updatedAt?: unknown;
}

export const DEFAULT_THEME: PageTheme = {
  id: "light",
  bgColor: "#f7f7f8",
  cardColor: "#ffffff",
  textColor: "#0f0f11",
  mutedColor: "#6b6b7b",
  accentColor: "#18181b",
  buttonStyle: "rounded",
  backgroundType: "solid",
  bgAnimation: "none",
};

export async function getPage(username: string): Promise<PageData | null> {
  try {
    const ref = doc(db, "pages", username.toLowerCase());
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    return snap.data() as PageData;
  } catch (err) {
    console.error("getPage error:", err);
    return null;
  }
}

export async function createOrUpdatePage(username: string, data: Partial<PageData>): Promise<void> {
  const ref = doc(db, "pages", username.toLowerCase());
  await setDoc(ref, { ...data, username: username.toLowerCase(), updatedAt: serverTimestamp() }, { merge: true });
}

export async function updateLinks(username: string, links: LinkItem[]): Promise<void> {
  const ref = doc(db, "pages", username.toLowerCase());
  await updateDoc(ref, { links, updatedAt: serverTimestamp() });
}

// Check if a link should be visible based on its schedule
export function isLinkScheduleActive(link: LinkItem): boolean {
  if (!link.scheduledStart && !link.scheduledEnd) return link.active;
  if (!link.active) return false;
  const now = new Date();
  if (link.scheduledStart && new Date(link.scheduledStart) > now) return false;
  if (link.scheduledEnd && new Date(link.scheduledEnd) < now) return false;
  return true;
}
