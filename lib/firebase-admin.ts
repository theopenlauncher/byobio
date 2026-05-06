import { initializeApp, getApps, cert, App } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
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

export async function getPageAdmin(username: string): Promise<PageData | null> {
  try {
    const app = getAdminApp();
    const db = getFirestore(app);
    const ref = db.collection("pages").doc(username.toLowerCase());
    const snap = await ref.get();
    if (!snap.exists) return null;
    const data = snap.data() as PageData;
    // Ensure theme exists with defaults
    if (!data.theme) data.theme = DEFAULT_THEME;
    return data;
  } catch (err) {
    console.error("getPageAdmin error:", err);
    return null;
  }
}
