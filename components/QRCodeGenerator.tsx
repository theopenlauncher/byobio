"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";

interface Props {
  url: string;
  username: string;
}

export default function QRCodeGenerator({ url, username }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [generated, setGenerated] = useState(false);

  useEffect(() => {
    if (!canvasRef.current || !url) return;
    QRCode.toCanvas(canvasRef.current, url, {
      width: 200,
      margin: 2,
      color: { dark: "#0f0f11", light: "#ffffff" },
    }).then(() => setGenerated(true)).catch(console.error);
  }, [url]);

  const handleDownload = () => {
    if (!canvasRef.current) return;
    const link = document.createElement("a");
    link.download = `${username}-qr.png`;
    link.href = canvasRef.current.toDataURL("image/png");
    link.click();
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <div style={{ padding: 16, background: "white", borderRadius: 14, border: "1.5px solid var(--border)", display: "inline-block", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
          <canvas ref={canvasRef} style={{ display: "block", borderRadius: 6 }} />
        </div>
      </div>

      {generated && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <button onClick={handleDownload} className="btn btn-primary" style={{ width: "100%", padding: "10px", fontSize: 14, borderRadius: 10, gap: 7 }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M7 2v7M4 6l3 3 3-3M2 10v1a1 1 0 001 1h8a1 1 0 001-1v-1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Download QR Code (.png)
          </button>
          <p style={{ fontSize: 12, color: "var(--text-subtle)", textAlign: "center" }}>
            Put this on your business cards, merch, or anywhere offline
          </p>
        </div>
      )}
    </div>
  );
}
