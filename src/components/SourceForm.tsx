"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function SourceForm() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function onSubmit(formData: FormData) {
    setError("");
    const response = await fetch("/api/sources", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: String(formData.get("name") ?? ""),
        url: String(formData.get("url") ?? ""),
        publisher: String(formData.get("publisher") ?? ""),
        published_on: String(formData.get("published_on") ?? ""),
        notes: String(formData.get("notes") ?? ""),
      }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      setError(data.error ?? "保存失败");
      return;
    }
    router.refresh();
  }

  return (
    <form className="form panel" action={onSubmit} style={{ padding: 18 }}>
      <h3>登记新来源</h3>
      <label>
        名称
        <input name="name" required maxLength={160} />
      </label>
      <label>
        链接
        <input name="url" type="url" placeholder="https://" />
      </label>
      <label>
        发布方
        <input name="publisher" maxLength={120} />
      </label>
      <label>
        发布日期
        <input name="published_on" type="date" />
      </label>
      <label>
        备注
        <textarea name="notes" maxLength={1000} />
      </label>
      {error ? <p className="error">{error}</p> : null}
      <button className="btn primary" type="submit">
        保存来源
      </button>
    </form>
  );
}
