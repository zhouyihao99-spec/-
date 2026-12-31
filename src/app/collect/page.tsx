import { RecordForm } from "@/components/RecordForm";
import { listSources } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function CollectPage() {
  const sources = await listSources();
  return (
    <main>
      <h2>采集信息</h2>
      <p className="muted">把新找到的公开资料写入信息库，并标明分类、来源和核对状态。</p>
      <RecordForm sources={sources} />
    </main>
  );
}
