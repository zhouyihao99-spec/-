import { createSource, listSources, parseSourceInput } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const sources = await listSources();
  return Response.json(sources, { headers: { "cache-control": "no-store" } });
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return Response.json({ error: "请求体无效" }, { status: 400 });
  const parsed = parseSourceInput(body);
  if (typeof parsed === "string") return Response.json({ error: parsed }, { status: 400 });
  const source = await createSource(parsed);
  return Response.json(source, { status: 201 });
}
