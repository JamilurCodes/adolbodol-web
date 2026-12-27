import { ImageResponse } from "next/og";
import { SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";

export const alt = `${SITE_NAME} — ${SITE_TAGLINE}`;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const host = new URL(SITE_URL).host;

/**
 * Generated at build time and reused as the `og:image` / `twitter:image` of
 * every route that does not override it.
 */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "linear-gradient(135deg, #102820 0%, #173c33 58%, #285b4c 100%)",
          color: "#faf6f0",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 76,
              height: 76,
              borderRadius: 999,
              background: "linear-gradient(135deg, #f8d797 0%, #f3bd68 55%, #d89a45 100%)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 54,
                height: 54,
                borderRadius: 999,
                background: "#f5f2e9",
              }}
            >
              <div style={{ width: 30, height: 30, borderRadius: 999, background: "#173c33" }} />
            </div>
          </div>
          <div style={{ fontSize: 46, fontWeight: 600, letterSpacing: "-0.03em" }}>{SITE_NAME}</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              fontSize: 26,
              fontWeight: 700,
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              color: "#f3bd68",
            }}
          >
            Good things find new homes
          </div>
          <div
            style={{
              fontSize: 82,
              fontWeight: 600,
              lineHeight: 1.05,
              letterSpacing: "-0.04em",
              maxWidth: 900,
            }}
          >
            Good things find new homes.
          </div>
          <div style={{ fontSize: 30, color: "rgba(250, 246, 240, 0.72)", maxWidth: 860 }}>
            Discover pre-owned finds, sell thoughtfully, and give useful things another chapter.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(250, 246, 240, 0.18)",
            paddingTop: 28,
            fontSize: 26,
            color: "rgba(250, 246, 240, 0.72)",
          }}
        >
          <div>{host}</div>
          <div style={{ color: "#f3bd68" }}>/listings</div>
        </div>
      </div>
    ),
    size,
  );
}
