import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";

export async function POST(req: NextRequest) {
  try {
    const { token, username } = await req.json();
    if (!token || !username) {
      return NextResponse.json({ error: "Missing token or username" }, { status: 400 });
    }

    const db = getAdminDb();
    const tokenRef = db.collection("magic_tokens").doc(token);
    const tokenSnap = await tokenRef.get();

    if (!tokenSnap.exists) {
      return NextResponse.json({ error: "Invalid or expired link" }, { status: 401 });
    }

    const data = tokenSnap.data()!;

    if (data.used) {
      return NextResponse.json({ error: "This link has already been used" }, { status: 401 });
    }
    if (data.expiresAt < Date.now()) {
      await tokenRef.delete();
      return NextResponse.json({ error: "This link has expired. Request a new one." }, { status: 401 });
    }
    if (data.username !== username.toLowerCase()) {
      return NextResponse.json({ error: "Invalid link" }, { status: 401 });
    }

    // Mark as used
    await tokenRef.update({ used: true });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("magic-verify error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
