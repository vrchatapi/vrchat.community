import { createOpenAPI } from "fumadocs-openapi/server";
import { env } from "node:process";

const specificationUrl = env.SPECIFICATION_URL || "https://vrchat.community/openapi.json";

export const openapi = createOpenAPI({
  input: { "vrchat.json": specificationUrl },
  // Sent once per browser session by /api/openapi/[id], instead of within every page.
  includeDocument: false,
  proxyUrl: "/api-proxy",
});
