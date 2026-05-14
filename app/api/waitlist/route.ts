import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";
import { FieldValue } from "firebase-admin/firestore";
import { rateLimit } from "@/lib/rateLimit";

export async function POST(req: NextRequest) {
  const limit = rateLimit(req, { windowMs: 60 * 60 * 1000, max: 5 });
  if (!limit.ok) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }

  try {
    const { email, useCase } = await req.json();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Invalid email address" }, { status: 400 });
    }

    const db = getAdminDb();

    // Check for duplicates
    const existing = await db.collection("waitlist")
      .where("email", "==", email.toLowerCase().trim())
      .limit(1)
      .get();

    if (!existing.empty) {
      return NextResponse.json({ success: true, alreadyJoined: true });
    }

    await db.collection("waitlist").add({
      email: email.toLowerCase().trim(),
      useCase: useCase || "",
      joinedAt: FieldValue.serverTimestamp(),
    });

    // Also update a counter doc
    await db.collection("meta").doc("waitlist").set(
      { count: FieldValue.increment(1) },
      { merge: true }
    );

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("waitlist error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
