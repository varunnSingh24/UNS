"use client";

// Replaces the root layout when it fails, so it carries its own document and styles.
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en-IN">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#0B0B0C", color: "#F6F4F0", fontFamily: "Georgia, serif" }}>
        <title>Urban Nova Stays</title>
        <div style={{ textAlign: "center", padding: 24 }}>
          <p style={{ letterSpacing: "0.32em", fontSize: 11, color: "#C8A97E", textTransform: "uppercase", fontFamily: "system-ui, sans-serif" }}>Urban Nova Stays</p>
          <h1 style={{ fontWeight: 300, fontSize: 44, margin: "16px 0 24px" }}>We&rsquo;ll be right back.</h1>
          <button
            onClick={() => retry()}
            style={{ background: "#C8A97E", color: "#0B0B0C", border: 0, padding: "14px 28px", letterSpacing: "0.2em", textTransform: "uppercase", fontSize: 11, cursor: "pointer" }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
