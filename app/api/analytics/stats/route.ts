import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const username = searchParams.get("username");
    const days = parseInt(searchParams.get("days") || "7");

    if (!username) {
      return NextResponse.json({ error: "Missing username" }, { status: 400 });
    }

    const db = getAdminDb();

    // Fetch global stats
    const statsSnap = await db.collection("analytics").doc(username.toLowerCase()).get();
    const stats = statsSnap.exists ? statsSnap.data()! : {};

    // Fetch daily breakdown for last N days
    const dailyDocs = await db
      .collection("analytics")
      .doc(username.toLowerCase())
      .collection("daily")
      .orderBy("date", "desc")
      .limit(days)
      .get();

    const daily = dailyDocs.docs.map((d) => d.data()).reverse();

    // Fill in missing days with zeros
    const filledDaily: { date: string; views: number; clicks: number }[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const key = date.toISOString().slice(0, 10);
      const existing = daily.find((d) => d.date === key);
      filledDaily.push({
        date: key,
        views: existing?.views || 0,
        clicks: existing?.clicks || 0,
      });
    }

    return NextResponse.json({
      totalViews: stats.totalViews || 0,
      totalClicks: stats.totalClicks || 0,
      lastActivity: stats.lastActivity || null,
      devices: stats.devices || {},
      browsers: stats.browsers || {},
      os: stats.os || {},
      referrers: stats.referrers || {},
      links: stats.links || {},
      daily: filledDaily,
    });
  } catch (err) {
    console.error("stats error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
