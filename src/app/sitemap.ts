import type { MetadataRoute } from "next";
import { origin } from "@/lib/origin";
import { source } from "@/lib/source";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return source.getPages().map(({ url }) => ({ url: new URL(url, origin).href }));
}
