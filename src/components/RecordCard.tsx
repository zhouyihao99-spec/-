import Link from "next/link";
import type { RecordRow } from "@/lib/types";

export function RecordCard({ record }: { record: RecordRow }) {
  const statusClass = record.status === "已核实" ? "good" : record.status === "存疑" ? "bad" : "warn";
  return (
    <article className="card">
      <div className="meta">
        <span className="pill">{record.category}</span>
        <span className={`pill ${statusClass}`}>{record.status}</span>
        {record.collected_on ? <span className="pill">{record.collected_on}</span> : null}
      </div>
      <h3>
        <Link href={`/records/${record.id}`}>{record.title}</Link>
      </h3>
      <p className="muted">{record.summary}</p>
      <div className="tags">
        {record.tags.map((tag) => (
          <span className="pill" key={tag}>
            {tag}
          </span>
        ))}
      </div>
    </article>
  );
}
