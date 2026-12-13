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
          background: "linear-gradient(135deg, #f8fafd, #e6edf8)",
          color: "#131a2b",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 640 }}>
          <div style={{ fontSize: 84, fontWeight: 700, lineHeight: 1, letterSpacing: -2 }}>{profile.name}</div>
          <div style={{ marginTop: 28, fontSize: 34, lineHeight: 1.25 }}>{profile.headline}</div>
        </div>
        <div
          style={{
            width: 360,
            height: 360,
            borderRadius: "46% 54% 52% 48% / 50% 46% 54% 50%",
            background:
              "radial-gradient(circle at 30% 26%, #ffffff 0%, #b9d6ff 30%, #8fb8ff 58%, #7a8cff 100%)",
            boxShadow: "0 40px 90px -30px rgba(60, 100, 220, 0.6)",
          }}
        />
      </div>
    ),
    size,
  );
}
