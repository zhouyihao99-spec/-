import { notFound } from "next/navigation";
import { RecordForm } from "@/components/RecordForm";
import { getRecord, listSources } from "@/lib/store";
import { safeHttpUrl } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function RecordDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const recordId = Number(id);
  if (!Number.isInteger(recordId) || recordId <= 0) notFound();
  const [record, sources] = await Promise.all([getRecord(recordId), listSources()]);
  if (!record) notFound();
  const sourceUrl = safeHttpUrl(record.source_url);
  return (
    <main>
      <div className="meta">
        <span className="pill">{record.category}</span>
        <span className={`pill ${record.status === "已核实" ? "good" : record.status === "存疑" ? "bad" : "warn"}`}>
          {record.status}
        </span>
        {record.collected_on ? <span className="pill">{record.collected_on}</span> : null}
      </div>
      <h2>{record.title}</h2>
      <p className="muted">{record.summary}</p>
      <p>{record.body}</p>
      {record.source_name ? (
        <p className="muted">
          来源：
          {sourceUrl ? (
            <a href={sourceUrl} target="_blank" rel="noreferrer">
              {record.source_name}
            </a>
          ) : (
            record.source_name
          )}
        </p>
      ) : null}
      <RecordForm sources={sources} record={record} />
    </main>
  );
}
