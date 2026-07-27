import { ImageResponse } from "next/og";
import { getCategory } from "@/data/categories";

export const alt = "Stockd digital product category";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

type Props = { params: { slug: string } };

export default function OG({ params }: Props) {
  const category = getCategory(params.slug);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "linear-gradient(135deg, #09090b 0%, #18181b 100%)",
          color: "white",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 32 }}>
          <span style={{ display: "flex", fontSize: 56, fontWeight: 800, letterSpacing: -2 }}>stockd</span>
          <span
            style={{
              display: "flex",
              width: 16,
              height: 16,
              borderRadius: 999,
              background: "#10b981",
            }}
          />
          <span style={{ display: "flex", fontSize: 56, fontWeight: 600, color: "#a1a1aa" }}>sale</span>
        </div>
        <div style={{ display: "flex", fontSize: 76, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>
          {category?.name ?? "Digital goods"}
        </div>
        <div style={{ display: "flex", marginTop: 28, fontSize: 32, color: "#d4d4d8" }}>
          Browse protected digital marketplace deals.
        </div>
        <div style={{ marginTop: 48, display: "flex", gap: 12 }}>
          <span
            style={{
              display: "flex",
              fontSize: 22,
              padding: "10px 18px",
              borderRadius: 999,
              background: "#10b981",
              color: "#06281e",
              fontWeight: 700,
            }}
          >
            stockdsale.com
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
