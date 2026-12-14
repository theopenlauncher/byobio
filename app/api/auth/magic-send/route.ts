import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";
import { Resend } from "resend";
import crypto from "crypto";

const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "BYObio";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://byobio.app";
const TOKEN_TTL_MS = 15 * 60 * 1000;

export async function POST(req: NextRequest) {
  try {
    const resendKey = process.env.RESEND_API_KEY;
    if (!resendKey) {
      return NextResponse.json({ error: "Email service not configured. Add RESEND_API_KEY to your environment variables." }, { status: 503 });
    }

    const { username } = await req.json();
    if (!username) return NextResponse.json({ error: "Missing username" }, { status: 400 });

    const db = getAdminDb();
    const pageRef = db.collection("pages").doc(username.toLowerCase());
    const pageSnap = await pageRef.get();

    if (!pageSnap.exists) return NextResponse.json({ error: "Page not found" }, { status: 404 });

    const pageData = pageSnap.data()!;
    const email: string | undefined = pageData.email;
    if (!email) return NextResponse.json({ error: "No recovery email set for this page." }, { status: 400 });

    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = Date.now() + TOKEN_TTL_MS;

    await db.collection("magic_tokens").doc(token).set({
      username: username.toLowerCase(), expiresAt, used: false, createdAt: new Date().toISOString(),
    });

    const resend = new Resend(resendKey);
    const magicUrl = `${APP_URL}/dashboard?magic=${token}&u=${username.toLowerCase()}`;

    // NOTE: With Resend free tier using onboarding@resend.dev, you can only
    // send to the email address that owns the Resend account.
    // To send to any email, verify a domain at resend.com/domains and set RESEND_FROM_DOMAIN.
    const fromAddress = process.env.RESEND_FROM_DOMAIN
      ? `${APP_NAME} <noreply@${process.env.RESEND_FROM_DOMAIN}>`
      : "onboarding@resend.dev";

    const result = await resend.emails.send({
      from: fromAddress,
      to: [email],
      subject: `Access your ${APP_NAME} dashboard — @${username}`,
      html: `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f7f7f8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="padding:48px 20px;">
<tr><td align="center"><table width="100%" style="max-width:520px;">
<tr><td style="padding-bottom:24px;">
  <table cellpadding="0" cellspacing="0"><tr>
    <td style="background:#18181b;border-radius:8px;width:32px;height:32px;text-align:center;vertical-align:middle;"><span style="color:white;font-size:18px;line-height:32px;display:block;">&rarr;</span></td>
    <td style="padding-left:10px;font-size:18px;font-weight:700;color:#0f0f11;">${APP_NAME}</td>
  </tr></table>
</td></tr>
<tr><td style="background:#ffffff;border-radius:16px;border:1.5px solid #e4e4e7;padding:40px;">
  <h1 style="margin:0 0 8px;font-size:24px;font-weight:700;color:#0f0f11;letter-spacing:-0.02em;">Your magic link</h1>
  <p style="margin:0 0 28px;font-size:15px;color:#6b6b7b;line-height:1.6;">
    Click below to access your <strong style="color:#0f0f11;">@${username}</strong> dashboard.<br>
    Works once · Expires in <strong>15 minutes</strong>.
  </p>
  <a href="${magicUrl}" style="display:inline-block;background:#18181b;color:#ffffff;padding:14px 28px;border-radius:12px;font-size:15px;font-weight:600;text-decoration:none;">
    Access my dashboard &rarr;
  </a>
  <p style="margin:28px 0 0;font-size:13px;color:#a0a0b0;line-height:1.6;">Didn't request this? Ignore this email — your account is safe.</p>
</td></tr>
<tr><td style="padding:20px 0 0;text-align:center;">
  <p style="margin:0;font-size:12px;color:#a0a0b0;">${APP_NAME} &middot; <a href="${APP_URL}" style="color:#a0a0b0;">${APP_URL}</a></p>
</td></tr>
</table></td></tr></table>
</body></html>`,
    });

    if (result.error) {
      console.error("Resend send error:", JSON.stringify(result.error));
      return NextResponse.json({
        error: `Email failed: ${result.error.message}. Note: with onboarding@resend.dev you can only send to the Resend account owner's email. Set RESEND_FROM_DOMAIN to send to anyone.`
      }, { status: 500 });
    }

    console.log("Magic link sent to:", email, "id:", result.data?.id);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("magic-send error:", err);
    return NextResponse.json({ error: `Server error: ${err instanceof Error ? err.message : "unknown"}` }, { status: 500 });
  }
}
