import Link from "next/link";
import { RecordCard } from "@/components/RecordCard";
import { getStats, listRecords } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [stats, records] = await Promise.all([getStats(), listRecords({})]);
  const featured = records.slice(0, 6);
  return (
    <main>
      <section className="hero">
        <div>
          <p className="muted">面向傲雷科技集团股份有限公司 / Olight 的公开信息工作台</p>
          <h2>把公司档案、产品、渠道、财务和上市进展收在一处，并持续补录新线索。</h2>
          <p className="muted">
            已预置来自招股说明书、保荐书和官网的公开资料。每条记录都带来源和核对状态，方便后续继续收集、修正和检索。
          </p>
          <div className="actions">
            <Link className="btn primary" href="/collect">
              新增一条信息
            </Link>
            <Link className="btn" href="/records">
              打开信息库
            </Link>
          </div>
        </div>
        <div className="stats">
          <div className="stat">
            <span className="muted">信息条目</span>
            <b>{stats.records}</b>
          </div>
          <div className="stat">
            <span className="muted">公开来源</span>
            <b>{stats.sources}</b>
          </div>
          <div className="stat">
            <span className="muted">待核对</span>
            <b>{stats.pending}</b>
          </div>
        </div>
      </section>

      <section className="grid">
        {stats.byCategory.map((item) => (
          <Link className="card" href={`/records?category=${encodeURIComponent(item.category)}`} key={item.category}>
            <span className="muted">{item.category}</span>
            <h3>{item.count} 条</h3>
          </Link>
        ))}
      </section>

      <section style={{ marginTop: 28 }}>
        <h2>最近更新</h2>
        <div className="grid">
          {featured.map((record) => (
            <RecordCard key={record.id} record={record} />
          ))}
        </div>
      </section>
    </main>
  );
}
