import { ImageResponse } from "next/og";
import { getProfile } from "@/content/profile";

// The preview is drawn in English for both languages: the image renderer has no Korean typeface.
const profile = getProfile("en");

export const alt = `${profile.name}: portfolio and resume`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The preview image shown when the site's link is pasted into LinkedIn or a chat. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 80px",
          background: "#131415",
          color: "#e9e8e4",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 660 }}>
          <div style={{ fontSize: 34, color: "#9c9da1" }}>{profile.name}</div>
          <div style={{ marginTop: 18, fontSize: 52, fontWeight: 600, lineHeight: 1.18, letterSpacing: -1 }}>{profile.headline}</div>
        </div>
        {/* the bubble: a ring of glass with a window highlight and blue pooled at the far side */}
        <div
          style={{
            width: 330,
            height: 330,
            borderRadius: "50%",
            border: "2px solid rgba(214, 224, 244, 0.55)",
            background:
              "radial-gradient(circle at 31% 25%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.1) 5%, rgba(255,255,255,0) 12%), radial-gradient(circle at 66% 72%, rgba(143,176,255,0.5) 0%, rgba(143,176,255,0) 48%)",
          }}
        />
      </div>
    ),
    size,
  );
}
