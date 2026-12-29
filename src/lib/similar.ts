import type { InferPageType } from "fumadocs-core/source";
import { search } from "./search";
import { source } from "./source";

type Page = InferPageType<typeof source>;

const similarLimit = 6;

/** Listed first on a page, in this order. The search index fills the remaining places. */
const prioritizedByPage: Record<string, Array<string>> = {
  "/": ["/javascript", "/python", "/dotnet", "/reference/get-current-user", "/websocket", "/faq"],
  "/contributing": ["/faq", "/", "/instances", "/websocket", "/shortlinks", "/tags"],
  "/instances": ["/reference/create-instance", "/reference/get-instance"],
  "/websocket": ["/reference/get-notifications", "/reference/get-friends", "/reference/get-user"],
  "/tags/user": ["/reference/get-user"],
  "/tags/group": ["/reference/get-group"],
  "/tags/world": ["/reference/get-world"],
  "/reference/get-current-user": [
    "/reference/verify2fa",
    "/reference/verify2faemail-code",
    "/reference/logout",
  ],
  "/reference/get-user": ["/tags/user"],
  "/reference/get-group": ["/tags/group"],
  "/reference/get-world": ["/tags/world"],
  "/reference/add-tags": ["/tags"],
  "/reference/remove-tags": ["/tags"],
};

/** Like `prioritizedByPage`, for every page of a folder. */
const prioritizedByFolder: Record<string, Array<string>> = {
  "(sdks)": [
    "/javascript",
    "/python",
    "/dotnet",
    "/java",
    "/dart",
    "/rust",
    "/reference/get-current-user",
  ],
  "reference/(instances)": ["/instances"],
  "reference/(friends)": ["/websocket"],
  "reference/(notifications)": ["/websocket"],
};

function getFolder(page: Page) {
  return page.path.split("/").slice(0, -1).join("/");
}

/** `List Group Members` to `Group Members`, as the action matches unrelated pages. */
function getSubject(title: string) {
  return title.replace(
    /^(add|cancel|check|clear|create|delete|discover|download|edits?|fetch|get|list|remove|search|set|show|update|upload)\s+((for|a|an|the|all)\s+)*/i,
    "",
  );
}

function getPrioritizedPages(page: Page) {
  const urls = [
    ...(prioritizedByPage[page.url] ?? []),
    ...(prioritizedByFolder[getFolder(page)] ?? []),
  ];

  return urls.flatMap((url) => {
    const prioritized = source.getPage(url.split("/").filter(Boolean));
    // Endpoints come from the specification, so a removed one shouldn't fail the build.
    if (!prioritized) console.warn(`Similar page "${url}" of "${page.url}" not found.`);

    return prioritized ?? [];
  });
}

async function searchSimilarPages(page: Page) {
  const pages = new Map(source.getPages().map((page) => [page.url, page]));
  const scores = new Map<Page, number>();

  const queries = [
    { query: getSubject(page.data.title ?? ""), weight: 2 },
    { query: page.data.title, weight: 1 },
    { query: page.data.description?.split("\n")[0], weight: 1 },
  ];

  for (const { query, weight } of queries) {
    if (!query) continue;

    // The limit includes matches within a page, not only the pages.
    const results = await search.search(query, { limit: 400 });

    for (const [rank, { url }] of results.filter(({ type }) => type === "page").entries()) {
      const result = pages.get(url);
      if (!result) continue;
      // Guides are long enough to match any endpoint, so they're only prioritized by hand.
      if (page.type === "openapi" && result.type !== "openapi") continue;

      const score = weight / (10 + rank);
      scores.set(result, (scores.get(result) ?? 0) + score);
    }
  }

  const folder = getFolder(page);
  const getScore = ([result, score]: [Page, number]) =>
    getFolder(result) === folder ? score * 2 : score;

  return [...scores].sort((a, b) => getScore(b) - getScore(a)).map(([result]) => result);
}

export async function getSimilarPages(page: Page) {
  const pages = new Set([...getPrioritizedPages(page), ...(await searchSimilarPages(page))]);
  pages.delete(page);

  return [...pages].slice(0, similarLimit);
}
