import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";
import { Resend } from "resend";
import crypto from "crypto";

const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "Lynkz";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://lynkz.app";
const TOKEN_TTL_MS = 15 * 60 * 1000; // 15 minutes

export async function POST(req: NextRequest) {
  try {
    const resendKey = process.env.RESEND_API_KEY;
    if (!resendKey) {
      return NextResponse.json({ error: "Email service not configured" }, { status: 503 });
    }

    const { username } = await req.json();
    if (!username) {
      return NextResponse.json({ error: "Missing username" }, { status: 400 });
    }

    const db = getAdminDb();
    const pageRef = db.collection("pages").doc(username.toLowerCase());
    const pageSnap = await pageRef.get();

    if (!pageSnap.exists) {
      return NextResponse.json({ error: "Page not found" }, { status: 404 });
    }

    const pageData = pageSnap.data()!;
    const email: string | undefined = pageData.email;

    if (!email) {
      return NextResponse.json(
        { error: "No recovery email on file for this page. Contact support." },
        { status: 400 }
      );
    }

    // Generate a secure token
    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = Date.now() + TOKEN_TTL_MS;

    // Store token in Firestore
    await db.collection("magic_tokens").doc(token).set({
      username: username.toLowerCase(),
      expiresAt,
      used: false,
      createdAt: new Date().toISOString(),
    });

    // Send email via Resend (key never leaves server)
    const resend = new Resend(resendKey);
    const magicUrl = `${APP_URL}/dashboard?magic=${token}&u=${username.toLowerCase()}`;

    await resend.emails.send({
      from: `${APP_NAME} <noreply@${process.env.RESEND_FROM_DOMAIN || "lynkz.app"}>`,
      to: email,
      subject: `Your ${APP_NAME} magic link`,
      html: `
        <!DOCTYPE html>
        <html>
        <head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
        <body style="margin:0;padding:0;background:#f7f7f8;font-family:-apple-system,sans-serif;">
          <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 20px;">
            <tr><td align="center">
              <table width="100%" style="max-width:480px;background:#fff;border-radius:16px;border:1.5px solid #e4e4e7;overflow:hidden;">
                <tr><td style="padding:32px;">
                  <div style="display:flex;align-items:center;gap:8px;margin-bottom:24px;">
                    <div style="width:32px;height:32px;background:#18181b;border-radius:8px;display:inline-flex;align-items:center;justify-content:center;">
                      <span style="color:white;font-size:16px;">→</span>
                    </div>
                    <span style="font-weight:700;font-size:18px;color:#0f0f11;">${APP_NAME}</span>
                  </div>
                  <h1 style="font-size:22px;font-weight:700;color:#0f0f11;margin:0 0 8px;letter-spacing:-0.02em;">
                    Your magic link
                  </h1>
                  <p style="font-size:14px;color:#6b6b7b;margin:0 0 28px;line-height:1.6;">
                    Click the button below to access your <strong>@${username}</strong> dashboard. This link expires in 15 minutes.
                  </p>
                  <a href="${magicUrl}" style="display:inline-block;background:#18181b;color:white;padding:13px 28px;border-radius:12px;font-size:15px;font-weight:500;text-decoration:none;margin-bottom:24px;">
                    Access my dashboard →
                  </a>
                  <p style="font-size:12px;color:#a0a0b0;margin:0;line-height:1.5;">
                    If you didn't request this, you can safely ignore this email.<br>
                    This link can only be used once and expires in 15 minutes.
                  </p>
                </td></tr>
                <tr><td style="padding:16px 32px;background:#f7f7f8;border-top:1px solid #e4e4e7;">
                  <p style="font-size:11px;color:#a0a0b0;margin:0;text-align:center;">
                    Sent by ${APP_NAME} · <a href="${APP_URL}" style="color:#6b6b7b;">${APP_URL}</a>
                  </p>
                </td></tr>
              </table>
            </td></tr>
          </table>
        </body>
        </html>
      `,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("magic-send error:", err);
    return NextResponse.json({ error: "Failed to send email" }, { status: 500 });
  }
}
