import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";
import { FieldValue } from "firebase-admin/firestore";
import { rateLimit } from "@/lib/rateLimit";

function getIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown"
  );
}

function parseDevice(ua: string): "mobile" | "tablet" | "desktop" {
  if (/tablet|ipad/i.test(ua)) return "tablet";
  if (/mobile|android|iphone/i.test(ua)) return "mobile";
  return "desktop";
}

function parseBrowser(ua: string): string {
  if (/edg\//i.test(ua)) return "Edge";
  if (/chrome/i.test(ua) && !/chromium/i.test(ua)) return "Chrome";
  if (/firefox/i.test(ua)) return "Firefox";
  if (/safari/i.test(ua) && !/chrome/i.test(ua)) return "Safari";
  if (/opera|opr/i.test(ua)) return "Opera";
  return "Other";
}

function parseOS(ua: string): string {
  if (/windows/i.test(ua)) return "Windows";
  if (/macintosh|mac os/i.test(ua)) return "macOS";
  if (/iphone|ipad/i.test(ua)) return "iOS";
  if (/android/i.test(ua)) return "Android";
  if (/linux/i.test(ua)) return "Linux";
  return "Other";
}

function parseReferrer(ref: string): string {
  if (!ref) return "Direct";
  try {
    const url = new URL(ref);
    const host = url.hostname.replace("www.", "");
    if (/instagram/.test(host)) return "Instagram";
    if (/twitter|x\.com/.test(host)) return "Twitter/X";
    if (/youtube/.test(host)) return "YouTube";
    if (/tiktok/.test(host)) return "TikTok";
    if (/linkedin/.test(host)) return "LinkedIn";
    if (/facebook/.test(host)) return "Facebook";
    if (/google/.test(host)) return "Google";
    if (/reddit/.test(host)) return "Reddit";
    return host;
  } catch {
    return "Unknown";
  }
}

export async function POST(req: NextRequest) {
  // Rate limit tracking to 60 events per minute per IP
  const limit = rateLimit(req, { windowMs: 60_000, max: 60 });
  if (!limit.ok) return NextResponse.json({ ok: true }); // silent drop
  try {
    const body = await req.json();
    const { username, linkId, linkTitle, linkUrl, type = "click" } = body;

    if (!username) return NextResponse.json({ ok: true }); // silent fail

    const ua = req.headers.get("user-agent") || "";
    const referrer = req.headers.get("referer") || "";
    const ip = getIp(req);
    const now = new Date();
    const dayKey = now.toISOString().slice(0, 10); // "2026-05-06"
    const hourKey = now.getUTCHours();

    const db = getAdminDb();

    // 1. Global page stats doc
    const statsRef = db.collection("analytics").doc(username.toLowerCase());
    const deviceType = parseDevice(ua);
    const browser = parseBrowser(ua);
    const os = parseOS(ua);
    const referrerSource = parseReferrer(referrer);

    const statsUpdate: Record<string, unknown> = {
      totalViews: FieldValue.increment(type === "view" ? 1 : 0),
      totalClicks: FieldValue.increment(type === "click" ? 1 : 0),
      lastActivity: now.toISOString(),
      [`devices.${deviceType}`]: FieldValue.increment(1),
      [`browsers.${browser}`]: FieldValue.increment(1),
      [`os.${os}`]: FieldValue.increment(1),
      [`referrers.${referrerSource}`]: FieldValue.increment(1),
    };

    if (type === "click" && linkId) {
      statsUpdate[`links.${linkId}.clicks`] = FieldValue.increment(1);
      statsUpdate[`links.${linkId}.title`] = linkTitle || "";
      statsUpdate[`links.${linkId}.url`] = linkUrl || "";
    }

    await statsRef.set(statsUpdate, { merge: true });

    // 2. Daily breakdown
    const dailyRef = db
      .collection("analytics")
      .doc(username.toLowerCase())
      .collection("daily")
      .doc(dayKey);

    const dailyUpdate: Record<string, unknown> = {
      date: dayKey,
      views: FieldValue.increment(type === "view" ? 1 : 0),
      clicks: FieldValue.increment(type === "click" ? 1 : 0),
      [`hours.${hourKey}`]: FieldValue.increment(1),
    };

    if (type === "click" && linkId) {
      dailyUpdate[`links.${linkId}`] = FieldValue.increment(1);
    }

    await dailyRef.set(dailyUpdate, { merge: true });

    // Trigger milestone check if this is a view
    if (type === "view" && process.env.INTERNAL_SECRET) {
      // Get current total asynchronously without blocking response
      const newTotal = await statsRef.get().then(s => (s.exists ? (s.data()?.totalViews || 0) : 0) + 1).catch(() => 0);
      fetch(`${process.env.NEXT_PUBLIC_APP_URL || ""}/api/milestones`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-internal-secret": process.env.INTERNAL_SECRET },
        body: JSON.stringify({ username: username.toLowerCase(), totalViews: newTotal }),
      }).catch(() => {});
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("track error:", err);
    return NextResponse.json({ ok: true }); // never fail silently to user
  }
}
