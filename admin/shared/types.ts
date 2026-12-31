import type { Range } from "./period.ts";

/** Worker 와 화면이 함께 쓰는 답의 모양. DB 함수(supabase/migrations 의 admin_*)와 맞춰 둔다 */

export type Unit = "hour" | "day";
export type InquiryStatus = "new" | "replied" | "closed";
export type InquiryKind = "question" | "bug" | "idea";
export type ErrorKind = "error" | "security";

export interface Todo {
  inquiries: {
    count: number;
    oldest: string | null;
    rows: {
      id: number;
      created_at: string;
      app: string;
      kind: InquiryKind;
      name: string;
      preview: string;
    }[];
  };
  errors: {
    error: number;
    security: number;
    rows: {
      fingerprint: string;
      kind: ErrorKind;
      source: "server" | "browser";
      name: string;
      path: string | null;
      count: number;
      last_seen: string;
    }[];
  };
}

/** 그래프의 한 칸. at 은 한국 시간 "2026-12-31T21". prev_ 로 시작하는 값은 앞 기간의 같은 자리다 */
export type Slot = { at: string } & Record<string, number>;

interface Period {
  range: Range;
  /** 기록을 시작한 날. 아직 기록이 없으면 null */
  since: string | null;
  unit: Unit;
  series: Slot[];
}

export interface OverviewTotals {
  visitors: number;
  views: number;
  downloads: number;
  devices: number;
}

export interface Overview extends Period {
  now: OverviewTotals | null;
  prev: OverviewTotals | null;
  apps: AppSummary[];
}

export interface VisitTotals {
  visitors: number;
  views: number;
  pages: number;
  single: number;
}

export const visitDims = [
  "path",
  "referrer",
  "utm",
  "country",
  "lang",
  "device",
  "os",
  "browser",
] as const;
export type VisitDim = (typeof visitDims)[number];

export interface FacetRow {
  value: string;
  visitors: number;
  views: number;
}

export interface Visits extends Period {
  now: VisitTotals | null;
  prev: VisitTotals | null;
  hours: number[];
  dims: Partial<Record<VisitDim, { total: number; rows: FacetRow[] }>>;
}

export interface AppTotals {
  viewers: number;
  downloads: number;
  downloaders: number;
  converted: number;
  devices: number;
}

export interface AppSummary {
  app: string;
  now: AppTotals | null;
  prev: AppTotals | null;
  version: string | null;
}

export interface AppList {
  range: Range;
  since: string | null;
  apps: AppSummary[];
}

export interface AppDetail extends Period {
  sources: {
    via: "utm" | "referrer" | "none";
    value: string;
    viewers: number;
    converted: number;
  }[];
  versions: {
    version: string;
    devices: number;
    recent: number;
    last_day: string;
  }[];
  device_countries: { value: string; people: number }[];
  download_countries: { value: string; people: number }[];
  download_os: { value: string; people: number }[];
}

/** 저장소가 아직 없으면 found 가 false 다 */
export interface Releases {
  found: boolean;
  releases: {
    tag: string;
    published_at: string | null;
    url: string;
    files: { name: string; downloads: number }[];
  }[];
}

export interface InquiryRow {
  id: number;
  created_at: string;
  app: string;
  app_version: string | null;
  kind: InquiryKind;
  name: string;
  status: InquiryStatus;
  replied_at: string | null;
  preview: string;
  has_memo: boolean;
}

export interface InquiryList {
  total: number;
  status: Partial<Record<InquiryStatus, number>>;
  app: Record<string, number>;
  kind: Partial<Record<InquiryKind, number>>;
  rows: InquiryRow[];
}

export interface Inquiry {
  id: number;
  created_at: string;
  app: string;
  app_version: string | null;
  os: string | null;
  kind: InquiryKind;
  name: string;
  email: string;
  message: string;
  status: InquiryStatus;
  replied_at: string | null;
  memo: string;
}

export interface SiteError {
  fingerprint: string;
  first_seen: string;
  last_seen: string;
  count: number;
  kind: ErrorKind;
  source: "server" | "browser";
  name: string;
  message: string;
  path: string | null;
  release: string | null;
  resolved_at: string | null;
}

export interface ErrorList {
  total: number;
  state: Partial<Record<"open" | "resolved", number>>;
  kind: Partial<Record<ErrorKind, number>>;
  rows: SiteError[];
}
