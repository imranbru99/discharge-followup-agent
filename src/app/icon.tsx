import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 32,
          height: 32,
          background: "#0c3f73",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#f4f8fc",
          fontSize: 12,
          fontWeight: 700,
        }}
      >
        AW
      </div>
    ),
    size,
  );
}
