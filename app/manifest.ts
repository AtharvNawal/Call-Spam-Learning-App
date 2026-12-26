import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Scam Call Practice",
    short_name: "Call Practice",
    start_url: "/app",
    display: "standalone",
    background_color: "#0c363d",
    theme_color: "#0c363d",
    icons: [{ src: "/favicon.ico", sizes: "any", type: "image/x-icon" }],
  };
}
