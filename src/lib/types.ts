export const CATEGORIES = [
  "公司档案",
  "产品结构",
  "市场渠道",
  "财务数据",
  "上市进展",
  "组织产能",
  "联系方式",
  "公开动态",
  "待核实",
] as const;

export const STATUSES = ["已核实", "待核实", "存疑"] as const;

export type Category = (typeof CATEGORIES)[number];
export type Status = (typeof STATUSES)[number];

export type Source = {
  id: number;
  name: string;
  url: string | null;
  publisher: string | null;
  published_on: string | null;
  notes: string | null;
};

export type RecordRow = {
  id: number;
  category: Category;
  title: string;
  summary: string | null;
  body: string | null;
  tags: string[];
  status: Status;
  source_id: number | null;
  source_name: string | null;
  source_url: string | null;
  collected_on: string | null;
  updated_at: string;
};

export function isCategory(value: string): value is Category {
  return (CATEGORIES as readonly string[]).includes(value);
}

export function isStatus(value: string): value is Status {
  return (STATUSES as readonly string[]).includes(value);
}

export function safeHttpUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol === "http:" || url.protocol === "https:") return url.toString();
    return null;
  } catch {
    return null;
  }
}
