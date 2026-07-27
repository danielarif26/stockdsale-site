import { ImageResponse } from "next/og";
import { getProductBySlug } from "@/lib/products-source";
import { formatPrice } from "@/lib/utils";

export const alt = "Stockd digital product";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

type Props = { params: { slug: string } };

export default async function OG({ params }: Props) {
  const product = await getProductBySlug(params.slug).catch(() => null);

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
        <div style={{ display: "flex", fontSize: 72, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>
          {product?.title ?? "Digital product"}
        </div>
        {product && (
          <div style={{ display: "flex", marginTop: 28, fontSize: 36, color: "#d4d4d8" }}>
            {formatPrice(product.priceCents)}
          </div>
        )}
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
