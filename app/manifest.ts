import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";

export const dynamic = "force-static";

/**
 * Installed-app icons come from brand/app-icon.png.
 * Drop Jason's rounded-square app icon on that file and run
 * `python3 scripts/generate-icons.py` to refresh apple-touch-icon.png,
 * app-icon-192.png, app-icon-512.png, and app-icon-maskable-512.png.
 * The favicon stays on brand/porch-emblem.png. The maskable icon is
 * rebuilt from that emblem with 20% padding on white.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "The Front Porch",
    short_name: "The Front Porch",
    description: siteConfig.description,
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#0B2A5B",
    icons: [
      {
        src: "/app-icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/app-icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/app-icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
