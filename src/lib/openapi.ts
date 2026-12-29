import type { Document } from "fumadocs-openapi";
import { createOpenAPI } from "fumadocs-openapi/server";
import { env } from "node:process";

const specificationUrl = env.SPECIFICATION_URL || "https://vrchat.community/openapi.json";

export const openapi = createOpenAPI({
  input: [specificationUrl],
  proxyUrl: "/api-proxy",
});

type Operation = {
  path: string;
  method: string;
};

const httpMethods = ["get", "put", "post", "delete", "options", "head", "patch", "trace", "query"];

/**
 * Reduces a specification to the given operations and the components they use,
 * so that a page doesn't carry the entire specification.
 */
export function pickOperations(document: Document, operations: Array<Operation>): Document {
  const paths: Record<string, object> = {};

  for (const { path, method } of operations) {
    const shared = Object.entries(document.paths?.[path] ?? {}).filter(
      ([key]) => key === method || !httpMethods.includes(key),
    );

    paths[path] = { ...paths[path], ...Object.fromEntries(shared) };
  }

  const source = document.components as Record<string, Record<string, unknown>> | undefined;
  const components: Record<string, Record<string, unknown>> = {
    // Referenced by name from `security`, rather than with a `$ref`.
    securitySchemes: { ...source?.securitySchemes },
  };

  function collect(value: unknown): void {
    if (typeof value === "string") {
      // Both `$ref` and discriminator mappings.
      const [, type, name] = /^#\/components\/([^/]+)\/([^/]+)/.exec(value) ?? [];
      if (!type || !name || components[type]?.[name]) return;

      const component = source?.[type]?.[name];
      if (!component) return;

      (components[type] ??= {})[name] = component;
      collect(component);
    } else if (value && typeof value === "object") {
      Object.values(value).forEach(collect);
    }
  }

  collect(paths);
  collect(components.securitySchemes);

  const { info, tags: _, webhooks: __, ...rest } = document;

  return {
    ...rest,
    info: { title: info?.title ?? "", version: info?.version ?? "" },
    paths,
    components,
  } as Document;
}
