import { RecordCard } from "@/components/RecordCard";
import { listRecords } from "@/lib/store";
import { CATEGORIES, STATUSES } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function RecordsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; status?: string }>;
}) {
  const filters = await searchParams;
  const records = await listRecords(filters);
  return (
    <main>
      <h2>信息库</h2>
      <p className="muted">按关键词、分类和核对状态检索已收集的傲雷信息。</p>
      <form className="toolbar" method="get">
        <input name="q" placeholder="搜索标题、摘要或正文" defaultValue={filters.q ?? ""} />
        <select name="category" defaultValue={filters.category ?? ""}>
          <option value="">全部分类</option>
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
        <select name="status" defaultValue={filters.status ?? ""}>
          <option value="">全部状态</option>
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
        <button className="btn primary" type="submit">
          检索
        </button>
      </form>
      <p className="muted">共 {records.length} 条</p>
      <div className="grid">
        {records.map((record) => (
          <RecordCard key={record.id} record={record} />
        ))}
      </div>
    </main>
  );
}
