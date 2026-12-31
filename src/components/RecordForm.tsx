"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CATEGORIES, STATUSES, type RecordRow, type Source } from "@/lib/types";

export function RecordForm({
  sources,
  record,
}: {
  sources: Source[];
  record?: RecordRow;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function onSubmit(formData: FormData) {
    setSaving(true);
    setError("");
    const payload = {
      category: String(formData.get("category") ?? ""),
      title: String(formData.get("title") ?? ""),
      summary: String(formData.get("summary") ?? ""),
      body: String(formData.get("body") ?? ""),
      tags: String(formData.get("tags") ?? ""),
      status: String(formData.get("status") ?? ""),
      source_id: String(formData.get("source_id") ?? ""),
      collected_on: String(formData.get("collected_on") ?? ""),
    };
    const response = await fetch(record ? `/api/records/${record.id}` : "/api/records", {
      method: record ? "PATCH" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json().catch(() => ({}));
    setSaving(false);
    if (!response.ok) {
      setError(data.error ?? "保存失败");
      return;
    }
    router.push(`/records/${data.id}`);
    router.refresh();
  }

  async function onDelete() {
    if (!record) return;
    if (!confirm("确认删除这条信息？")) return;
    const response = await fetch(`/api/records/${record.id}`, { method: "DELETE" });
    if (!response.ok) {
      setError("删除失败");
      return;
    }
    router.push("/records");
    router.refresh();
  }

  return (
    <form className="form" action={onSubmit}>
      <label>
        分类
        <select name="category" defaultValue={record?.category ?? "待核实"} required>
          {CATEGORIES.map((category) => (
            <option key={category}>{category}</option>
          ))}
        </select>
      </label>
      <label>
        标题
        <input name="title" defaultValue={record?.title ?? ""} required maxLength={120} />
      </label>
      <label>
        摘要
        <input name="summary" defaultValue={record?.summary ?? ""} maxLength={400} />
      </label>
      <label>
        正文
        <textarea name="body" defaultValue={record?.body ?? ""} maxLength={8000} />
      </label>
      <label>
        标签
        <input name="tags" defaultValue={record?.tags.join("，") ?? ""} placeholder="用逗号分隔" />
      </label>
      <label>
        核对状态
        <select name="status" defaultValue={record?.status ?? "待核实"}>
          {STATUSES.map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
      </label>
      <label>
        来源
        <select name="source_id" defaultValue={record?.source_id ?? ""}>
          <option value="">暂不关联来源</option>
          {sources.map((source) => (
            <option key={source.id} value={source.id}>
              {source.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        采集日期
        <input name="collected_on" type="date" defaultValue={record?.collected_on ?? "2026-12-31"} />
      </label>
      {error ? <p className="error">{error}</p> : null}
      <div className="actions">
        <button className="btn primary" type="submit" disabled={saving}>
          {saving ? "保存中…" : record ? "保存修改" : "写入信息库"}
        </button>
        {record ? (
          <button className="btn" type="button" onClick={onDelete}>
            删除
          </button>
        ) : null}
      </div>
    </form>
  );
}
