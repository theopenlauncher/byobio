import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";
import { readFileSync } from "fs";
import { join } from "path";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const username = searchParams.get("username");
    const format = searchParams.get("format") || "json"; // json | csv | html

    if (!username) return NextResponse.json({ error: "Missing username" }, { status: 400 });

    const db = getAdminDb();
    const snap = await db.collection("pages").doc(username.toLowerCase()).get();
    if (!snap.exists) return NextResponse.json({ error: "Page not found" }, { status: 404 });

    const data = snap.data()!;
    const links = (data.links || []).filter((l: { active: boolean }) => l.active);

    if (format === "csv") {
      const rows = ["Title,URL,Active"].concat(
        (data.links || []).map((l: { title: string; url: string; active: boolean }) =>
          `"${l.title.replace(/"/g, '""')}","${l.url}","${l.active}"`
        )
      );
      return new NextResponse(rows.join("\n"), {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": `attachment; filename="${username}-links.csv"`,
        },
      });
    }

    if (format === "html") {
      // Standalone file: inline the BYObio icon so it works offline, unless the user set their own.
      const favicon = typeof data.faviconUrl === "string" && /^https?:\/\//.test(data.faviconUrl)
        ? data.faviconUrl.replace(/"/g, "&quot;")
        : `data:image/svg+xml;base64,${Buffer.from(readFileSync(join(process.cwd(), "public", "icon.svg"))).toString("base64")}`;
      const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${data.title || username}'s Links</title>
  <link rel="icon" href="${favicon}">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, sans-serif; background: #f7f7f8; min-height: 100vh; display: flex; flex-direction: column; align-items: center; padding: 60px 20px; }
    .card { background: white; border-radius: 16px; padding: 32px; max-width: 480px; width: 100%; box-shadow: 0 4px 24px rgba(0,0,0,0.08); }
    h1 { font-size: 22px; font-weight: 700; color: #0f0f11; margin-bottom: 6px; }
    p { font-size: 14px; color: #6b6b7b; margin-bottom: 24px; line-height: 1.6; }
    a { display: flex; align-items: center; justify-content: space-between; background: #f7f7f8; border-radius: 12px; padding: 14px 18px; text-decoration: none; color: #0f0f11; font-size: 14px; font-weight: 500; margin-bottom: 10px; transition: background 0.15s; }
    a:hover { background: #f0f0f2; }
    footer { margin-top: 32px; font-size: 12px; color: #a0a0b0; text-align: center; }
  </style>
</head>
<body>
  <div class="card">
    <h1>${data.title || username}</h1>
    ${data.bio ? `<p>${data.bio}</p>` : ""}
    ${links.map((l: { url: string; title: string }) => `<a href="${l.url}" target="_blank" rel="noopener noreferrer">${l.title} →</a>`).join("\n    ")}
  </div>
  <footer>Exported from BYObio · ${new Date().toLocaleDateString()}</footer>
</body>
</html>`;
      return new NextResponse(html, {
        headers: {
          "Content-Type": "text/html",
          "Content-Disposition": `attachment; filename="${username}-links.html"`,
        },
      });
    }

    // Default: JSON
    const exportData = {
      username: data.username,
      title: data.title,
      bio: data.bio,
      exportedAt: new Date().toISOString(),
      links: (data.links || []).map((l: { id: string; title: string; url: string; active: boolean }) => ({
        title: l.title,
        url: l.url,
        active: l.active,
      })),
    };

    return new NextResponse(JSON.stringify(exportData, null, 2), {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="${username}-links.json"`,
      },
    });
  } catch (err) {
    console.error("export error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
