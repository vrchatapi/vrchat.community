"use client";
import { createOpenAPIPage } from "fumadocs-openapi/ui";

export const OpenAPIPage = createOpenAPIPage({
  generateTypeScriptDefinitions: false,
  // Sends cookies as cookies, since URLs can end up in logs.
  playground: { fetchOptions: { proxyForwardCookie: false } },
  // showResponseSchema: false,
});
