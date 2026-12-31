import { getSimilarPages } from "@/lib/similar";
import { source } from "@/lib/source";
import Link from "fumadocs-core/link";
import { flattenTree } from "fumadocs-core/page-tree";
import type { InferPageType } from "fumadocs-core/source";

/** Descriptions of endpoints are Markdown, of which only the text is shown. */
function getSummary(description?: string) {
  return description
    ?.split("\n")[0]
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[`*]/g, "");
}

export async function SimilarPages({ page }: { page: InferPageType<typeof source> }) {
  const pages = await getSimilarPages(page);
  if (pages.length === 0) return null;

  // Named as in the sidebar, with the method of an endpoint.
  const names = new Map(
    flattenTree(source.getPageTree().children).map(({ url, name }) => [url, name]),
  );

  return (
    // Google otherwise describes a page with the text of these links, and it ignores the
    // attribute on a nav.
    <section
      data-nosnippet
      aria-labelledby="similar-pages"
      className="@container mt-6 border-t pt-6"
    >
      <h2 id="similar-pages" className="mb-4 font-semibold">
        Similar pages
      </h2>
      <ul className="grid gap-3 @lg:grid-cols-2 @4xl:grid-cols-3">
        {pages.map(({ url, data }) => (
          <li key={url} className="min-w-0">
            <Link
              href={url}
              prefetch={false}
              className="flex h-full flex-col gap-1 rounded-lg border p-4 text-sm transition-colors hover:bg-fd-accent/80 hover:text-fd-accent-foreground"
            >
              <span className="flex items-start gap-2 font-medium">
                {names.get(url) ?? data.title}
              </span>{" "}
              {data.description && (
                <span className="truncate text-fd-muted-foreground">
                  {getSummary(data.description)}
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
