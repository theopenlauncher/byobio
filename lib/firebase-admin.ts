import { initializeApp, getApps, cert, App } from "firebase-admin/app";
import { getFirestore, Firestore } from "firebase-admin/firestore";
import { PageData, DEFAULT_THEME } from "./firebase";

function getAdminApp(): App {
  if (getApps().length > 0) return getApps()[0];
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
    return initializeApp({ credential: cert(serviceAccount) });
  }
  return initializeApp({ projectId });
}

export function getAdminDb(): Firestore {
  return getFirestore(getAdminApp());
}

export async function getPageAdmin(username: string): Promise<PageData | null> {
  try {
    const db = getAdminDb();
    const ref = db.collection("pages").doc(username.toLowerCase());
    const snap = await ref.get();
    if (!snap.exists) return null;
    const raw = snap.data() as Record<string, unknown>;

    // Strip Firestore Timestamps and sensitive fields — prevents
    // "Only plain objects can be passed to Client Components" errors
    delete raw.pinHash;
    delete raw.updatedAt;
    delete raw.createdAt;
    delete raw.email; // never expose recovery email to public page

    const data = raw as unknown as PageData;
    if (!data.theme) data.theme = DEFAULT_THEME;
    return data;
  } catch (err) {
    console.error("getPageAdmin error:", err);
    return null;
  }
}
