import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";
import { Resend } from "resend";

const MILESTONES = [100, 500, 1000, 5000, 10000, 50000];
const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "BYObio";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://byobio.app";

export async function POST(req: NextRequest) {
  // This route is called by the analytics track endpoint internally
  // Verify with a shared secret
  const secret = req.headers.get("x-internal-secret");
  if (secret !== process.env.INTERNAL_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { username, totalViews } = await req.json();
    if (!username || !totalViews) return NextResponse.json({ ok: true });

    const resendKey = process.env.RESEND_API_KEY;
    if (!resendKey) return NextResponse.json({ ok: true });

    const db = getAdminDb();
    const pageRef = db.collection("pages").doc(username.toLowerCase());
    const pageSnap = await pageRef.get();
    if (!pageSnap.exists) return NextResponse.json({ ok: true });

    const pageData = pageSnap.data()!;
    const email: string | undefined = pageData.email;
    if (!email) return NextResponse.json({ ok: true });

    // Find which milestone was just crossed
    const milestone = MILESTONES.find(m => {
      const prev = pageData.lastMilestoneSent || 0;
      return totalViews >= m && prev < m;
    });

    if (!milestone) return NextResponse.json({ ok: true });

    // Mark milestone as sent
    await pageRef.update({ lastMilestoneSent: milestone });

    const resend = new Resend(resendKey);
    const fromAddress = process.env.RESEND_FROM_DOMAIN
      ? `${APP_NAME} <noreply@${process.env.RESEND_FROM_DOMAIN}>`
      : "onboarding@resend.dev";

    const pageUrl = `${APP_URL}/${username}`;
    const dashUrl = `${APP_URL}/dashboard`;

    await resend.emails.send({
      from: fromAddress,
      to: [email],
      subject: `🎉 Your ${APP_NAME} page just hit ${milestone.toLocaleString()} views!`,
      html: `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f7f7f8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 20px;">
<tr><td align="center"><table width="100%" style="max-width:520px;">
<tr><td style="padding-bottom:20px;">
  <table cellpadding="0" cellspacing="0"><tr>
    <td style="background:#18181b;border-radius:8px;width:30px;height:30px;text-align:center;vertical-align:middle;"><span style="color:white;font-size:15px;line-height:30px;">&rarr;</span></td>
    <td style="padding-left:9px;font-size:17px;font-weight:700;color:#0f0f11;">${APP_NAME}</td>
  </tr></table>
</td></tr>
<tr><td style="background:#ffffff;border-radius:16px;border:1.5px solid #e4e4e7;padding:36px;text-align:center;">
  <div style="font-size:48px;margin-bottom:16px;">🎉</div>
  <h1 style="margin:0 0 10px;font-size:26px;font-weight:700;color:#0f0f11;letter-spacing:-0.02em;">
    ${milestone.toLocaleString()} views!
  </h1>
  <p style="margin:0 0 24px;font-size:16px;color:#6b6b7b;line-height:1.6;">
    Your page <strong style="color:#0f0f11;">@${username}</strong> just crossed<br>
    <strong style="color:#0f0f11;">${milestone.toLocaleString()} total views</strong>. That's huge!
  </p>
  <a href="${pageUrl}" style="display:inline-block;background:#18181b;color:#fff;padding:12px 24px;border-radius:10px;font-size:14px;font-weight:600;text-decoration:none;margin-bottom:12px;">
    View your page &rarr;
  </a><br>
  <a href="${dashUrl}" style="display:inline-block;padding:10px 20px;border-radius:10px;font-size:14px;color:#6b6b7b;text-decoration:none;">
    Go to dashboard
  </a>
  <hr style="border:none;border-top:1px solid #e4e4e7;margin:24px 0;">
  <p style="margin:0;font-size:13px;color:#a0a0b0;line-height:1.6;">
    Keep sharing your ${APP_NAME} link everywhere.<br>
    The next milestone is ${(MILESTONES[MILESTONES.indexOf(milestone) + 1] || milestone * 5).toLocaleString()} views 🚀
  </p>
</td></tr>
<tr><td style="padding:18px 0;text-align:center;">
  <p style="margin:0;font-size:12px;color:#a0a0b0;">${APP_NAME} &middot; <a href="${APP_URL}" style="color:#a0a0b0;">${APP_URL}</a></p>
</td></tr>
</table></td></tr>
</table></body></html>`,
    });

    return NextResponse.json({ ok: true, milestone });
  } catch (err) {
    console.error("milestone error:", err);
    return NextResponse.json({ ok: true });
  }
}
