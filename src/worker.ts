import { openapi } from "./lib/openapi";
import { env } from "cloudflare:workers";

const proxy = openapi.createProxy({
  allowedOrigins: ["https://api.vrchat.cloud"],
});

export default {
  async fetch(request): Promise<Response> {
    const { pathname } = new URL(request.url);

    if (pathname === "/api-proxy") {
      // Other sites could otherwise send requests with the VRChat cookies of their visitors.
      if (request.method !== "POST" || request.headers.get("sec-fetch-site") !== "same-origin")
        return Response.json("Only VRChat.community can send this request.", { status: 403 });

      return proxy.handle(request);
    }

    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
