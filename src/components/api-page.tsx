"use client";
import { createOpenAPIPage } from "fumadocs-openapi/ui";

export const OpenAPIPage = createOpenAPIPage({
  generateTypeScriptDefinitions: () => undefined,
  // showResponseSchema: false,
});
