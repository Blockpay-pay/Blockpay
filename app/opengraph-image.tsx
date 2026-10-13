import { ImageResponse } from "next/og"

export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#111827",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            fontSize: 72,
            fontWeight: 700,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 96,
              height: 96,
              borderRadius: 24,
              backgroundColor: "#4F46E5",
              fontSize: 56,
            }}
          >
            B
          </div>
          BlockPay
        </div>
        <div style={{ display: "flex", marginTop: 24, fontSize: 32, color: "#B899EB" }}>
          Non-custodial USDC payroll &amp; invoicing on Stellar
        </div>
      </div>
    ),
    { ...size }
  )
}
