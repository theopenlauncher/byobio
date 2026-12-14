import { initializeApp, getApps } from "firebase/app";
import { getFirestore, doc, getDoc, setDoc, updateDoc, addDoc, collection, serverTimestamp } from "firebase/firestore";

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
export type LinkType = "url" | "email" | "phone" | "whatsapp" | "divider";

export interface LinkItem {
  id: string;
  type?: LinkType;
  title: string;
  url: string;
  icon?: string; // emoji
  active: boolean;
  scheduledStart?: string | null;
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
  verified?: boolean;
  totalViews?: number;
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

// Reserved usernames that cannot be claimed
export const RESERVED_USERNAMES = new Set([
  "admin", "api", "dashboard", "docs", "help", "support", "www",
  "login", "signup", "register", "account", "settings", "billing",
  "terms", "privacy", "about", "contact", "home", "index", "null",
  "undefined", "root", "superadmin", "moderator", "staff", "team",
  "lynkz", "byobio", "official", "verified", "featured",
]);

export function getLinkUrl(link: LinkItem): string {
  if (!link.url) return "#";
  switch (link.type) {
    case "email": return link.url.startsWith("mailto:") ? link.url : `mailto:${link.url}`;
    case "phone": return link.url.startsWith("tel:") ? link.url : `tel:${link.url.replace(/\s/g, "")}`;
    case "whatsapp": {
      const num = link.url.replace(/\D/g, "");
      return `https://wa.me/${num}`;
    }
    default: return link.url;
  }
}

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

export function isLinkScheduleActive(link: LinkItem): boolean {
  if (link.type === "divider") return link.active;
  if (!link.scheduledStart && !link.scheduledEnd) return link.active;
  if (!link.active) return false;
  const now = new Date();
  if (link.scheduledStart && new Date(link.scheduledStart) > now) return false;
  if (link.scheduledEnd && new Date(link.scheduledEnd) < now) return false;
  return true;
}

export async function joinWaitlist(email: string, useCase?: string): Promise<void> {
  await addDoc(collection(db, "waitlist"), {
    email: email.toLowerCase().trim(),
    useCase: useCase || "",
    joinedAt: serverTimestamp(),
  });
}
