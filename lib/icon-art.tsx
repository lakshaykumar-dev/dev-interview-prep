import { ImageResponse } from "next/og";

// Full bleed square so it also works as a maskable icon. Text stays inside the safe center.
export function iconImage(size: number) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center", background: "#1d4ed8", color: "#fff",
        }}
      >
        <div style={{ fontSize: size * 0.3, fontWeight: 700, letterSpacing: -size * 0.01 }}>.NET</div>
        <div style={{ fontSize: size * 0.11, letterSpacing: size * 0.02, opacity: 0.85 }}>PREP</div>
      </div>
    ),
    { width: size, height: size },
  );
}
