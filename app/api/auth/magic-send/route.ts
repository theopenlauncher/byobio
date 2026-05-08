import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";
import { Resend } from "resend";
import crypto from "crypto";

const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "Lynkz";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://lynkz.app";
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

    if (!email) {
      return NextResponse.json({ error: "No recovery email set for this page." }, { status: 400 });
    }

    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = Date.now() + TOKEN_TTL_MS;

    await db.collection("magic_tokens").doc(token).set({
      username: username.toLowerCase(),
      expiresAt,
      used: false,
      createdAt: new Date().toISOString(),
    });

    const resend = new Resend(resendKey);
    const magicUrl = `${APP_URL}/dashboard?magic=${token}&u=${username.toLowerCase()}`;

    // Use onboarding@resend.dev as from — works without domain verification
    // Switch to your own domain once verified on Resend
    const fromAddress = process.env.RESEND_FROM_DOMAIN
      ? `${APP_NAME} <noreply@${process.env.RESEND_FROM_DOMAIN}>`
      : `${APP_NAME} <onboarding@resend.dev>`;

    const { error: sendError } = await resend.emails.send({
      from: fromAddress,
      to: email,
      subject: `Access your ${APP_NAME} dashboard`,
      html: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f7f7f8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:48px 20px;">
    <tr><td align="center">
      <table width="100%" style="max-width:520px;">
        <!-- Logo -->
        <tr><td style="padding-bottom:24px;">
          <table cellpadding="0" cellspacing="0">
            <tr>
              <td style="background:#18181b;border-radius:8px;width:32px;height:32px;text-align:center;vertical-align:middle;">
                <span style="color:white;font-size:16px;font-weight:700;line-height:32px;">&rarr;</span>
              </td>
              <td style="padding-left:10px;font-size:18px;font-weight:700;color:#0f0f11;">${APP_NAME}</td>
            </tr>
          </table>
        </td></tr>
        <!-- Card -->
        <tr><td style="background:#ffffff;border-radius:16px;border:1.5px solid #e4e4e7;padding:40px;box-shadow:0 4px 24px rgba(0,0,0,0.06);">
          <h1 style="margin:0 0 8px;font-size:24px;font-weight:700;color:#0f0f11;letter-spacing:-0.02em;">Your magic link</h1>
          <p style="margin:0 0 28px;font-size:15px;color:#6b6b7b;line-height:1.6;">
            Click below to instantly access your <strong style="color:#0f0f11;">@${username}</strong> dashboard. No PIN needed — this link works once and expires in <strong>15 minutes</strong>.
          </p>
          <a href="${magicUrl}"
            style="display:inline-block;background:#18181b;color:#ffffff;padding:14px 28px;border-radius:12px;font-size:15px;font-weight:600;text-decoration:none;letter-spacing:-0.01em;">
            Access my dashboard &rarr;
          </a>
          <p style="margin:28px 0 0;font-size:13px;color:#a0a0b0;line-height:1.6;">
            Didn't request this? You can safely ignore this email. Your account is secure.
          </p>
        </td></tr>
        <!-- Footer -->
        <tr><td style="padding:20px 0 0;text-align:center;">
          <p style="margin:0;font-size:12px;color:#a0a0b0;">${APP_NAME} &middot; <a href="${APP_URL}" style="color:#a0a0b0;text-decoration:none;">${APP_URL}</a></p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    });

    if (sendError) {
      console.error("Resend error:", sendError);
      return NextResponse.json({ error: "Failed to send email. Check your Resend configuration." }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("magic-send error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
