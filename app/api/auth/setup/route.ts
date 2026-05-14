import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";
import { hashPin, isValidPin } from "@/lib/auth";
import { RESERVED_USERNAMES } from "@/lib/firebase";
import { rateLimit } from "@/lib/rateLimit";

export async function POST(req: NextRequest) {
  // Rate limit: 10 new page creations per hour per IP
  const limit = rateLimit(req, { windowMs: 60 * 60 * 1000, max: 10 });
  if (!limit.ok) {
    return NextResponse.json({ error: "Too many requests. Try again later." }, { status: 429 });
  }

  try {
    const { username, pin, claim } = await req.json();

    if (!username || !pin) {
      return NextResponse.json({ error: "Missing username or PIN" }, { status: 400 });
    }
    if (!isValidPin(pin)) {
      return NextResponse.json({ error: "PIN must be 4–6 digits" }, { status: 400 });
    }

    // Check reserved usernames
    if (RESERVED_USERNAMES.has(username.toLowerCase())) {
      return NextResponse.json({ error: "This username is reserved and cannot be used." }, { status: 400 });
    }

    const db = getAdminDb();
    const pageRef = db.collection("pages").doc(username.toLowerCase());
    const pageSnap = await pageRef.get();
    const pinHash = await hashPin(pin);

    if (pageSnap.exists) {
      const existing = pageSnap.data()!;
      if (existing.pinHash && !claim) {
        return NextResponse.json({ error: "This username is already taken" }, { status: 409 });
      }
      await pageRef.update({ pinHash });
    } else {
      await pageRef.set({
        username: username.toLowerCase(),
        title: username,
        bio: "",
        links: [],
        pinHash,
        verified: false,
        theme: {
          id: "light", bgColor: "#f7f7f8", cardColor: "#ffffff",
          textColor: "#0f0f11", mutedColor: "#6b6b7b", accentColor: "#18181b",
          buttonStyle: "rounded", backgroundType: "solid", bgAnimation: "none",
        },
        createdAt: new Date().toISOString(),
      });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("setup error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
