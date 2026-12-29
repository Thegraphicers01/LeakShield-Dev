export type Verdict = "LEAK" | "NEEDS_REVIEW" | "BASELINE_NEW" | "CLEAN" | "CREDIT_NOTE" | "SHORT_DELIVERY";
export type ReviewReason = "UNSPECIFIED_PACK_SIZE" | "DIMENSION_MISMATCH";
export type Citation = Readonly<{ rule_id: string; title: string; snippet: string; score: number }>;
export type InvoiceLine = Readonly<{
  line_id: string; sku: string; description: string; hsn: string; gst_rate: number;
  qty: number; received_qty?: number; unit: string; pack_size: string | null;
  unit_price_rs: number; baseline_price_rs: number | null; baseline_unit?: string;
}>;
export type AuditRow = InvoiceLine & Readonly<{
  verdict: Verdict; reason: ReviewReason | null; leak_rs: number; citations: readonly Citation[];
}>;
export type AuditResponse = Readonly<{
  invoice_id: string; supplier: string; invoice_date: string;
  summary: Readonly<{ total_leak_rs: number; row_count: number }>;
  rows: readonly AuditRow[];
}>;
export type SessionState = Readonly<{
  status: "idle" | "uploading" | "ready" | "error";
  source: "live" | "fallback" | null;
  file_name: string | null; data: AuditResponse | null; error: string | null;
}>;
export type ReRunPayload = Readonly<{
  invoice_id: string; lines: readonly InvoiceLine[]; issue_note?: string;
  leak_rs?: never; // computed by the server only
}>;
