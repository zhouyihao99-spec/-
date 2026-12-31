import { sql } from "./db";
import {
  isCategory,
  isStatus,
  safeHttpUrl,
  type Category,
  type RecordRow,
  type Source,
  type Status,
} from "./types";

const RECORD_SELECT = `
  select
    r.id,
    r.category,
    r.title,
    r.summary,
    r.body,
    r.tags,
    r.status,
    r.source_id,
    s.name as source_name,
    s.url as source_url,
    r.collected_on::text as collected_on,
    r.updated_at::text as updated_at
  from records r
  left join sources s on s.id = r.source_id
`;

export async function listSources(): Promise<Source[]> {
  return sql<Source>(
    `select id, name, url, publisher, published_on::text as published_on, notes
     from sources
     order by id`,
  );
}

export async function listRecords(filters: {
  q?: string;
  category?: string;
  status?: string;
}): Promise<RecordRow[]> {
  const clauses: string[] = [];
  const params: unknown[] = [];
  if (filters.q?.trim()) {
    params.push(`%${filters.q.trim()}%`);
    clauses.push(
      `(r.title ilike $${params.length} or coalesce(r.summary,'') ilike $${params.length} or coalesce(r.body,'') ilike $${params.length})`,
    );
  }
  if (filters.category && isCategory(filters.category)) {
    params.push(filters.category);
    clauses.push(`r.category = $${params.length}`);
  }
  if (filters.status && isStatus(filters.status)) {
    params.push(filters.status);
    clauses.push(`r.status = $${params.length}`);
  }
  const where = clauses.length ? `where ${clauses.join(" and ")}` : "";
  return sql<RecordRow>(`${RECORD_SELECT} ${where} order by r.updated_at desc, r.id desc`, params);
}

export async function getRecord(id: number): Promise<RecordRow | null> {
  const rows = await sql<RecordRow>(`${RECORD_SELECT} where r.id = $1`, [id]);
  return rows[0] ?? null;
}

export async function getStats() {
  const [totals] = await sql<{ records: string; sources: string; pending: string }>(
    `select
       (select count(*)::text from records) as records,
       (select count(*)::text from sources) as sources,
       (select count(*)::text from records where status <> '已核实') as pending`,
  );
  const byCategory = await sql<{ category: string; count: string }>(
    `select category, count(*)::text as count from records group by category order by category`,
  );
  return {
    records: Number(totals?.records ?? 0),
    sources: Number(totals?.sources ?? 0),
    pending: Number(totals?.pending ?? 0),
    byCategory: byCategory.map((row) => ({ category: row.category, count: Number(row.count) })),
  };
}

function cleanText(value: unknown, max: number): string {
  return String(value ?? "")
    .trim()
    .slice(0, max);
}

function cleanTags(value: unknown): string[] {
  const raw = Array.isArray(value) ? value : String(value ?? "").split(/[,，]/);
  return [...new Set(raw.map((item) => String(item).trim()).filter(Boolean))].slice(0, 12);
}

export type RecordInput = {
  category: Category;
  title: string;
  summary: string;
  body: string;
  tags: string[];
  status: Status;
  source_id: number | null;
  collected_on: string | null;
};

export function parseRecordInput(body: Record<string, unknown>): RecordInput | string {
  const category = cleanText(body.category, 20);
  const status = cleanText(body.status, 10);
  const title = cleanText(body.title, 120);
  if (!isCategory(category)) return "请选择有效分类";
  if (!isStatus(status)) return "请选择有效状态";
  if (!title) return "标题不能为空";
  const sourceIdRaw = body.source_id;
  const sourceId =
    sourceIdRaw === null || sourceIdRaw === undefined || sourceIdRaw === ""
      ? null
      : Number(sourceIdRaw);
  if (sourceId !== null && (!Number.isInteger(sourceId) || sourceId <= 0)) return "来源编号无效";
  const collected = cleanText(body.collected_on, 10);
  if (collected && !/^\d{4}-\d{2}-\d{2}$/.test(collected)) return "采集日期格式应为 YYYY-MM-DD";
  return {
    category,
    title,
    summary: cleanText(body.summary, 400),
    body: cleanText(body.body, 8000),
    tags: cleanTags(body.tags),
    status,
    source_id: sourceId,
    collected_on: collected || null,
  };
}

export async function createRecord(input: RecordInput): Promise<RecordRow> {
  const rows = await sql<{ id: number }>(
    `insert into records (category, title, summary, body, tags, status, source_id, collected_on)
     values ($1,$2,$3,$4,$5,$6,$7,$8)
     returning id`,
    [
      input.category,
      input.title,
      input.summary,
      input.body,
      input.tags,
      input.status,
      input.source_id,
      input.collected_on,
    ],
  );
  const created = await getRecord(rows[0].id);
  if (!created) throw new Error("创建失败");
  return created;
}

export async function updateRecord(id: number, input: RecordInput): Promise<RecordRow | null> {
  const rows = await sql<{ id: number }>(
    `update records
     set category=$2, title=$3, summary=$4, body=$5, tags=$6, status=$7, source_id=$8, collected_on=$9, updated_at=now()
     where id=$1
     returning id`,
    [
      id,
      input.category,
      input.title,
      input.summary,
      input.body,
      input.tags,
      input.status,
      input.source_id,
      input.collected_on,
    ],
  );
  if (!rows[0]) return null;
  return getRecord(id);
}

export async function deleteRecord(id: number): Promise<boolean> {
  const rows = await sql<{ id: number }>(`delete from records where id=$1 returning id`, [id]);
  return Boolean(rows[0]);
}

export function parseSourceInput(body: Record<string, unknown>) {
  const name = cleanText(body.name, 160);
  if (!name) return "来源名称不能为空";
  const url = safeHttpUrl(cleanText(body.url, 500) || null);
  if (cleanText(body.url, 500) && !url) return "来源链接必须是 http 或 https";
  const published = cleanText(body.published_on, 10);
  if (published && !/^\d{4}-\d{2}-\d{2}$/.test(published)) return "发布日期格式应为 YYYY-MM-DD";
  return {
    name,
    url,
    publisher: cleanText(body.publisher, 120) || null,
    published_on: published || null,
    notes: cleanText(body.notes, 1000) || null,
  };
}

export async function createSource(input: {
  name: string;
  url: string | null;
  publisher: string | null;
  published_on: string | null;
  notes: string | null;
}): Promise<Source> {
  const rows = await sql<Source>(
    `insert into sources (name, url, publisher, published_on, notes)
     values ($1,$2,$3,$4,$5)
     returning id, name, url, publisher, published_on::text as published_on, notes`,
    [input.name, input.url, input.publisher, input.published_on, input.notes],
  );
  return rows[0];
}
