import { SourceForm } from "@/components/SourceForm";
import { listSources } from "@/lib/store";
import { safeHttpUrl } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function SourcesPage() {
  const sources = await listSources();
  return (
    <main>
      <h2>来源库</h2>
      <p className="muted">每条信息都应能回到原始公开出处。新来源登记后，可在采集页关联。</p>
      <div className="source-list">
        {sources.map((source) => {
          const url = safeHttpUrl(source.url);
          return (
            <article className="card" key={source.id}>
              <h3>
                {url ? (
                  <a href={url} target="_blank" rel="noreferrer">
                    {source.name}
                  </a>
                ) : (
                  source.name
                )}
              </h3>
              <p className="muted">
                {source.publisher ?? "发布方未填"}
                {source.published_on ? ` · ${source.published_on}` : ""}
              </p>
              {url ? <p className="muted">{url}</p> : null}
              {source.notes ? <p>{source.notes}</p> : null}
            </article>
          );
        })}
      </div>
      <SourceForm />
    </main>
  );
}
