import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";
import { hashPin } from "@/lib/auth";
import { FieldValue } from "firebase-admin/firestore";

const MAX_ATTEMPTS = 3;
const LOCKOUT_MS = 24 * 60 * 60 * 1000; // 24 hours

function getIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown"
  );
}

export async function POST(req: NextRequest) {
  try {
    const { username, pin } = await req.json();

    if (!username || !pin) {
      return NextResponse.json({ error: "Missing username or PIN" }, { status: 400 });
    }

    const ip = getIp(req);
    const db = getAdminDb();
    const lockoutKey = `lockout_${ip}_${username.toLowerCase()}`;
    const lockoutRef = db.collection("lockouts").doc(lockoutKey);
    const lockoutSnap = await lockoutRef.get();

    // Check lockout
    if (lockoutSnap.exists) {
      const data = lockoutSnap.data()!;
      const lockedUntil: number = data.lockedUntil || 0;
      const attempts: number = data.attempts || 0;

      if (lockedUntil > Date.now()) {
        const minutesLeft = Math.ceil((lockedUntil - Date.now()) / 60000);
        return NextResponse.json(
          { error: `Too many attempts. Try again in ${minutesLeft} minutes.`, locked: true },
          { status: 429 }
        );
      }

      // Lockout expired — clear it
      if (lockedUntil > 0 && lockedUntil <= Date.now()) {
        await lockoutRef.delete();
      }
    }

    // Fetch page and verify PIN
    const pageRef = db.collection("pages").doc(username.toLowerCase());
    const pageSnap = await pageRef.get();

    if (!pageSnap.exists) {
      return NextResponse.json({ error: "Page not found" }, { status: 404 });
    }

    const pageData = pageSnap.data()!;
    const storedHash: string = pageData.pinHash || "";

    if (!storedHash) {
      return NextResponse.json({ error: "No PIN set for this page" }, { status: 400 });
    }

    const inputHash = await hashPin(pin);
    const correct = inputHash === storedHash;

    if (correct) {
      // Clear any lockout on success
      if (lockoutSnap.exists) await lockoutRef.delete();
      return NextResponse.json({ success: true });
    }

    // Wrong PIN — increment attempts
    const currentAttempts = (lockoutSnap.data()?.attempts || 0) + 1;
    const remainingAttempts = MAX_ATTEMPTS - currentAttempts;

    if (currentAttempts >= MAX_ATTEMPTS) {
      await lockoutRef.set({
        ip,
        username: username.toLowerCase(),
        attempts: currentAttempts,
        lockedUntil: Date.now() + LOCKOUT_MS,
        lockedAt: FieldValue.serverTimestamp(),
      });
      return NextResponse.json(
        { error: "Too many incorrect attempts. You are locked out for 24 hours.", locked: true },
        { status: 429 }
      );
    }

    await lockoutRef.set({
      ip,
      username: username.toLowerCase(),
      attempts: currentAttempts,
      lockedUntil: 0,
    }, { merge: true });

    return NextResponse.json(
      { error: `Incorrect PIN. ${remainingAttempts} attempt${remainingAttempts === 1 ? "" : "s"} remaining.`, remainingAttempts },
      { status: 401 }
    );
  } catch (err) {
    console.error("verify error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
