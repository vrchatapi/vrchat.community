import { openapi } from "./lib/openapi";
import { env } from "cloudflare:workers";

const proxy = openapi.createProxy({
  allowedOrigins: ["https://api.vrchat.cloud"],
});

export default {
  async fetch(request): Promise<Response> {
    const { pathname } = new URL(request.url);

    if (pathname === "/api-proxy")
      return proxy.handle(request);

    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
