import { ImageResponse } from "next/og";

export const alt = "StackTrim AI Spend Audit";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: "#f7fbef", color: "#18201f", display: "flex", flexDirection: "column", justifyContent: "center", padding: 72, fontFamily: "Arial" }}>
        <div style={{ color: "#0c7c59", fontSize: 30, fontWeight: 700 }}>StackTrim by Credex</div>
        <div style={{ fontSize: 86, fontWeight: 800, lineHeight: 1, marginTop: 24 }}>Find wasted AI spend</div>
        <div style={{ color: "#65706d", fontSize: 36, marginTop: 26 }}>Benchmark tools, switch plans, and capture discounts.</div>
      </div>
    ),
    size
  );
}
