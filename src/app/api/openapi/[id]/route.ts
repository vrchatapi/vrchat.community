import { openapi } from "@/lib/openapi";

export const dynamic = "force-static";

export async function GET(_: Request, { params }: RouteContext<"/api/openapi/[id]">) {
  const { id } = await params;
  const { bundled } = await openapi.getSchema(id);

  return Response.json(bundled);
}

export async function generateStaticParams() {
  return Object.keys(await openapi.getSchemas()).map((id) => ({ id }));
}
