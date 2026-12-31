import { createRecord, listRecords, parseRecordInput } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const records = await listRecords({
    q: url.searchParams.get("q") ?? undefined,
    category: url.searchParams.get("category") ?? undefined,
    status: url.searchParams.get("status") ?? undefined,
  });
  return Response.json(records, { headers: { "cache-control": "no-store" } });
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return Response.json({ error: "请求体无效" }, { status: 400 });
  const parsed = parseRecordInput(body);
  if (typeof parsed === "string") return Response.json({ error: parsed }, { status: 400 });
  const record = await createRecord(parsed);
  return Response.json(record, { status: 201 });
}
