import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";
import { hashPin, isValidPin } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const { username, pin, claim } = await req.json();

    if (!username || !pin) {
      return NextResponse.json({ error: "Missing username or PIN" }, { status: 400 });
    }
    if (!isValidPin(pin)) {
      return NextResponse.json({ error: "PIN must be 4–6 digits" }, { status: 400 });
    }

    const db = getAdminDb();
    const pageRef = db.collection("pages").doc(username.toLowerCase());
    const pageSnap = await pageRef.get();
    const pinHash = await hashPin(pin);

    if (pageSnap.exists) {
      const existing = pageSnap.data()!;
      // If page already has a PIN and this isn't a claim request, block it
      if (existing.pinHash && !claim) {
        return NextResponse.json({ error: "This username is already taken" }, { status: 409 });
      }
      // Claim existing page (no PIN set yet) or overwrite
      await pageRef.update({ pinHash });
    } else {
      // Brand new page
      await pageRef.set({
        username: username.toLowerCase(),
        title: username,
        bio: "",
        links: [],
        pinHash,
        theme: {
          id: "light", bgColor: "#f7f7f8", cardColor: "#ffffff",
          textColor: "#0f0f11", mutedColor: "#6b6b7b", accentColor: "#18181b",
          buttonStyle: "rounded", backgroundType: "solid",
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
