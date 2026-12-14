import { getPageAdmin } from "@/lib/firebase-admin";
import { getLinkUrl, isLinkScheduleActive } from "@/lib/firebase";
import { detectSocialPlatform } from "@/lib/themes";
import { resolveAvatar } from "@/lib/avatar";

interface Props {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ theme?: string }>;
}

export default async function WidgetPage({ params }: Props) {
  const { username } = await params;
  const page = await getPageAdmin(username);

  if (!page) {
    return (
      <html><body style={{ margin: 0, fontFamily: "sans-serif", display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", color: "#a0a0b0", fontSize: 14 }}>
        Page not found
      </body></html>
    );
  }

  const theme = page.theme;
  const visibleLinks = page.links?.filter(isLinkScheduleActive) || [];
  const avatarUrl = resolveAvatar(username, page.avatarUrl);
  const btnRadius = theme?.buttonStyle === "pill" ? "999px" : theme?.buttonStyle === "sharp" ? "4px" : "12px";

  return (
    <html>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <style>{`
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            background: ${theme?.bgColor || "#f7f7f8"};
            min-height: 100vh;
            padding: 24px 16px;
            display: flex;
            flex-direction: column;
            align-items: center;
          }
          .page { width: 100%; max-width: 380px; }
          .header { text-align: center; margin-bottom: 20px; }
          .avatar { width: 64px; height: 64px; border-radius: 50%; object-fit: cover; margin: 0 auto 10px; display: block; border: 3px solid ${theme?.cardColor || "#fff"}; }
          .name { font-size: 16px; font-weight: 700; color: ${theme?.textColor || "#0f0f11"}; margin-bottom: 4px; }
          .bio { font-size: 13px; color: ${theme?.mutedColor || "#6b6b7b"}; line-height: 1.5; }
          .links { display: flex; flex-direction: column; gap: 8px; }
          a.link {
            display: flex; align-items: center; justify-content: space-between;
            background: ${theme?.cardColor || "#fff"};
            border-radius: ${btnRadius};
            padding: 12px 16px;
            text-decoration: none;
            box-shadow: 0 1px 4px rgba(0,0,0,0.07);
            border: 1px solid rgba(0,0,0,0.05);
            transition: transform 0.15s;
          }
          a.link:hover { transform: translateY(-1px); }
          .link-title { font-size: 13px; font-weight: 600; color: ${theme?.textColor || "#0f0f11"}; }
          .divider { border: none; border-top: 1px solid ${theme?.mutedColor || "#d1d5db"}40; margin: 4px 0; }
          .divider-label { font-size: 11px; color: ${theme?.mutedColor || "#6b6b7b"}; text-align: center; padding: 4px 0; }
          .footer { margin-top: 16px; text-align: center; font-size: 11px; color: ${theme?.mutedColor || "#a0a0b0"}80; }
          .footer a { color: inherit; text-decoration: none; }
          .arrow { color: ${theme?.mutedColor || "#a0a0b0"}; }
        `}</style>
      </head>
      <body>
        <div className="page">
          <div className="header">
            <img src={avatarUrl} alt={page.title} className="avatar" />
            <p className="name">{page.title}</p>
            {page.bio && <p className="bio">{page.bio}</p>}
          </div>
          <div className="links">
            {visibleLinks.map((link) => {
              if (link.type === "divider") {
                return (
                  <div key={link.id}>
                    <hr className="divider" />
                    {link.title && <p className="divider-label">{link.title}</p>}
                  </div>
                );
              }
              const social = detectSocialPlatform(link.url);
              const href = getLinkUrl(link);
              return (
                <a key={link.id} href={href} target="_blank" rel="noopener noreferrer" className="link">
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    {link.icon && <span style={{ fontSize: 16 }}>{link.icon}</span>}
                    {!link.icon && social && (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill={social.color}>
                        <path d={social.icon} />
                      </svg>
                    )}
                    <span className="link-title">{link.title}</span>
                  </div>
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="arrow">
                    <path d="M3 7h8M7 3l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
              );
            })}
          </div>
          {!page.hideBranding && (
            <p className="footer">
              <a href={`${process.env.NEXT_PUBLIC_APP_URL || "https://byobio.app"}/${username}`} target="_blank" rel="noopener noreferrer">
                Made with BYObio
              </a>
            </p>
          )}
        </div>
      </body>
    </html>
  );
}
