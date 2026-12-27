import type { MetadataRoute } from "next";

/** Tells the phone how to install the app: name, icon and full screen */
export default function manifest(): MetadataRoute.Manifest {
  const icon = (size: number) => ({ src: `/icon-${size}.png`, sizes: `${size}x${size}`, type: "image/png" });
  return {
    name: "SukiPay", short_name: "SukiPay", description: "Know who owes you",
    start_url: "/", display: "standalone", background_color: "#d3d6da", theme_color: "#d3d6da",
    icons: [icon(192), icon(512), { ...icon(512), purpose: "maskable" }],
  };
}
