import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";
import { hashPin } from "@/lib/auth";
import { FieldValue } from "firebase-admin/firestore";

const MAX_ATTEMPTS = 3;
const LOCKOUT_MS = 24 * 60 * 60 * 1000;

function getIp(req: NextRequest): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}

export async function POST(req: NextRequest) {
  try {
    const { username, pin } = await req.json();
    if (!username || !pin) return NextResponse.json({ error: "Missing username or PIN" }, { status: 400 });

    const db = getAdminDb();

    // Check if page exists and has a PIN set
    const pageRef = db.collection("pages").doc(username.toLowerCase());
    const pageSnap = await pageRef.get();

    if (!pageSnap.exists) return NextResponse.json({ error: "Page not found" }, { status: 404 });

    const pageData = pageSnap.data()!;

    // Legacy page with no PIN — signal client to go to claim flow
    if (!pageData.pinHash) return NextResponse.json({ noPin: true }, { status: 200 });

    // Sentinel check (client checking existence, not real PIN)
    if (pin === "CHECK_EXISTS") return NextResponse.json({ exists: true }, { status: 200 });

    // IP lockout check
    const ip = getIp(req);
    const lockoutKey = `lockout_${ip}_${username.toLowerCase()}`;
    const lockoutRef = db.collection("lockouts").doc(lockoutKey);
    const lockoutSnap = await lockoutRef.get();

    if (lockoutSnap.exists) {
      const data = lockoutSnap.data()!;
      if (data.lockedUntil > Date.now()) {
        const minutesLeft = Math.ceil((data.lockedUntil - Date.now()) / 60000);
        return NextResponse.json({ error: `Too many attempts. Try again in ${minutesLeft} minutes.`, locked: true }, { status: 429 });
      }
      if (data.lockedUntil > 0 && data.lockedUntil <= Date.now()) await lockoutRef.delete();
    }

    // Verify PIN
    const inputHash = await hashPin(pin);
    if (inputHash === pageData.pinHash) {
      if (lockoutSnap.exists) await lockoutRef.delete();
      return NextResponse.json({ success: true });
    }

    // Wrong PIN
    const currentAttempts = (lockoutSnap.data()?.attempts || 0) + 1;
    const remaining = MAX_ATTEMPTS - currentAttempts;

    if (currentAttempts >= MAX_ATTEMPTS) {
      await lockoutRef.set({ ip, username: username.toLowerCase(), attempts: currentAttempts, lockedUntil: Date.now() + LOCKOUT_MS, lockedAt: FieldValue.serverTimestamp() });
      return NextResponse.json({ error: "Too many incorrect attempts. Locked out for 24 hours.", locked: true }, { status: 429 });
    }

    await lockoutRef.set({ ip, username: username.toLowerCase(), attempts: currentAttempts, lockedUntil: 0 }, { merge: true });
    return NextResponse.json({ error: `Incorrect PIN. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`, remainingAttempts: remaining }, { status: 401 });

  } catch (err) {
    console.error("verify error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
