import { Video } from "lucide-react";
import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#A10054",
        borderRadius: 38,
      }}
    >
      <Video size={86} color="#FFF8EC" aria-hidden="true" />
    </div>,
    size
  );
}
