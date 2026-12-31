import { deleteRecord, getRecord, parseRecordInput, updateRecord } from "@/lib/store";

export const dynamic = "force-dynamic";

function parseId(id: string): number | null {
  const value = Number(id);
  return Number.isInteger(value) && value > 0 ? value : null;
}

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const recordId = parseId(id);
  if (!recordId) return Response.json({ error: "编号无效" }, { status: 400 });
  const record = await getRecord(recordId);
  if (!record) return Response.json({ error: "记录不存在" }, { status: 404 });
  return Response.json(record, { headers: { "cache-control": "no-store" } });
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const recordId = parseId(id);
  if (!recordId) return Response.json({ error: "编号无效" }, { status: 400 });
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return Response.json({ error: "请求体无效" }, { status: 400 });
  const parsed = parseRecordInput(body);
  if (typeof parsed === "string") return Response.json({ error: parsed }, { status: 400 });
  const record = await updateRecord(recordId, parsed);
  if (!record) return Response.json({ error: "记录不存在" }, { status: 404 });
  return Response.json(record);
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const recordId = parseId(id);
  if (!recordId) return Response.json({ error: "编号无效" }, { status: 400 });
  const ok = await deleteRecord(recordId);
  if (!ok) return Response.json({ error: "记录不存在" }, { status: 404 });
  return new Response(null, { status: 204 });
}
