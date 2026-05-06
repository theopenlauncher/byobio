import { initializeApp, getApps } from "firebase/app";
import { getFirestore, doc, getDoc, setDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";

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
export const storage = getStorage(app);

export type ButtonStyle = "rounded" | "pill" | "sharp";
export type ThemeId = "light" | "dark" | "rose" | "sky" | "sage" | "violet" | "peach" | "slate";

export interface LinkItem {
  id: string;
  title: string;
  url: string;
  active: boolean;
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
}

export interface PageData {
  username: string;
  title: string;
  bio: string;
  avatarUrl?: string;
  links: LinkItem[];
  theme: PageTheme;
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

export async function uploadAvatar(username: string, file: File): Promise<string> {
  const storageRef = ref(storage, `avatars/${username.toLowerCase()}`);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}
