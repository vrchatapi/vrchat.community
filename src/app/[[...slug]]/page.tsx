import { getPageContributors, source } from "@/lib/source";
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from "fumadocs-ui/layouts/notebook/page";
import { notFound } from "next/navigation";
import { getMDXComponents } from "@/components/mdx";
import type { Metadata } from "next";
import { createRelativeLink } from "fumadocs-ui/mdx";
import { OpenAPIPage } from "@/components/api-page";
import { SimilarPages } from "@/components/similar-pages";
import { pickOperations } from "@/lib/openapi";
import { ActionBar } from "./action-bar";
import { Callout } from "fumadocs-ui/components/callout";
import Link from "fumadocs-core/link";
import { buttonVariants } from "fumadocs-ui/components/ui/button";
import { cn } from "@/lib/cn";
import { origin } from "@/lib/origin";

function TooShort() {
  return (
    <Callout title="Want to contribute to this page?" className="text-balance">
      This page is a bit short and could use more detail. If you have knowledge, examples, or
      improvements to add, consider contributing to help expand it.
      <Link
        className={cn(
          buttonVariants({
            size: "sm",
            color: "primary",
            className: "flex not-prose mt-2!",
          }),
        )}
      >
        Edit this page
      </Link>
    </Callout>
  );
}

export default async function Page(props: PageProps<"/[[...slug]]">) {
  const params = await props.params;

  const page = source.getPage(params.slug);
  if (!page) notFound();

  if (page.type === "openapi") {
    const { payload, ...openapiProps } = page.data.getOpenAPIPageProps();
    const { bundled } = page.data.getSchema();

    return (
      <DocsPage full footer={{ enabled: false }}>
        <h1 className="text-[1.75em] font-semibold">{page.data.title}</h1>
        <DocsBody>
          <OpenAPIPage
            {...openapiProps}
            payload={{
              ...payload,
              bundled: pickOperations(bundled, openapiProps.operations ?? []),
            }}
          />
        </DocsBody>
        <SimilarPages page={page} />
      </DocsPage>
    );
  }

  const { body: MDX, toc } = await page.data.load();

  return (
    <DocsPage toc={toc} full={page.data.full} footer={{ enabled: false }}>
      {page.url === "/" && (
        // The site name in Google's results, see https://developers.google.com/search/docs/appearance/site-names
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "VRChat.community",
              url: origin.href,
            }),
          }}
        />
      )}
      <DocsTitle>{page.data.preferred_title || page.data.title}</DocsTitle>
      <DocsDescription className="mb-0">{page.data.description}</DocsDescription>
      <ActionBar page={page} />
      <DocsBody>
        <MDX
          components={getMDXComponents({
            a: createRelativeLink(source, page),
            TooShort,
          })}
        />
      </DocsBody>
      <SimilarPages page={page} />
    </DocsPage>
  );
}

export async function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata(props: PageProps<"/[[...slug]]">): Promise<Metadata> {
  const params = await props.params;

  const page = source.getPage(params.slug);
  if (!page) notFound();

  const contributors = await getPageContributors(page);
  const title = ("preferred_title" in page.data && page.data.preferred_title) || page.data.title;

  return {
    // The home page takes the default title from the layout, and guides and SDKs its template.
    ...(page.url !== "/" && {
      title:
        page.type === "openapi"
          ? { absolute: `${title.replace(/\.$/, "")} via the VRChat API` }
          : title,
    }),
    description:
      ("short_description" in page.data && page.data.short_description) || page.data.description,
    metadataBase: origin,
    alternates: {
      canonical: page.url,
    },
    applicationName: "VRChat.community",
    openGraph: {
      title,
      type: "article",
      modifiedTime: (
        ("lastModified" in page.data && page.data.lastModified) ||
        new Date()
      ).toISOString(),
      authors: contributors.slice(0, 6).map(({ url }) => url),
      siteName: "VRChat.community • API documentation, SDKs, and more",
      url: page.url,
    },
    // openGraph: {
    //   images: getPageImage(page).url,
    // },
  };
}
