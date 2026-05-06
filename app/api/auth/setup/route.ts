import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";
import { hashPin, isValidPin } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const { username, pin } = await req.json();

    if (!username || !pin) {
      return NextResponse.json({ error: "Missing username or PIN" }, { status: 400 });
    }

    if (!isValidPin(pin)) {
      return NextResponse.json(
        { error: "PIN must be 4–6 digits" },
        { status: 400 }
      );
    }

    const db = getAdminDb();
    const pageRef = db.collection("pages").doc(username.toLowerCase());
    const pageSnap = await pageRef.get();

    // Only allow setup if page doesn't exist yet OR has no PIN
    if (pageSnap.exists && pageSnap.data()?.pinHash) {
      return NextResponse.json(
        { error: "This username is already taken" },
        { status: 409 }
      );
    }

    const pinHash = await hashPin(pin);

    if (pageSnap.exists) {
      await pageRef.update({ pinHash });
    } else {
      // Create fresh page
      await pageRef.set({
        username: username.toLowerCase(),
        title: username,
        bio: "",
        links: [],
        pinHash,
        theme: {
          id: "light",
          bgColor: "#f7f7f8",
          cardColor: "#ffffff",
          textColor: "#0f0f11",
          mutedColor: "#6b6b7b",
          accentColor: "#18181b",
          buttonStyle: "rounded",
          backgroundType: "solid",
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
