import type { AuditResponse, ReRunPayload } from "../types/audit";

export const MAX_BYTES = 5 * 1024 * 1024;
export function guardFile(file: File): string | null {
  if (!/\.(csv|json)$/i.test(file.name)) return "Only .csv or .json files are allowed.";
  if (file.size === 0) return "File is empty.";
  return file.size > MAX_BYTES ? "File exceeds 5 MB." : null;
}

export function neutralizeCell(value: unknown): string {
  const s = String(value ?? "");
  if (/^-?\d+(\.\d+)?$/.test(s)) return s; // keep credit-note negatives numeric
  return /^([\t\r]|\s*[=+\-@])/.test(s) ? `'${s}` : s;
}
export const toCsvCell = (value: unknown): string => `"${neutralizeCell(value).replace(/"/g, '""')}"`;

const PII: ReadonlyArray<readonly [RegExp, string]> = [
  [/\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]/gi, "[GSTIN]"],
  [/\b[A-Z]{4}0[A-Z\d]{6}\b/gi, "[IFSC]"],
  [/\b(a\/c|acct|account)\b\.?(\s*(?:no|number)\b\.?)?\s*(?:is\s*)?[:#-]?\s*[\dX*][\dX* -]{2,}[\dX*]/gi, "$1 [ACCOUNT]"],
  [/[\w.+-]+@[\w.-]+/g, "[EMAIL_OR_UPI]"],
  [/(?<!\d)(?:\+?91[\s-]?|0)?[6-9]\d{4}[\s-]?\d{5}(?!\d)/g, "[PHONE]"],
  [/(?<!\d)\d(?:[ -]?\d){8,17}(?!\d)/g, "[ACCOUNT]"],
];
export const redactPII = (text: string): string => PII.reduce((out, [re, mask]) => out.replace(re, mask), text);

export type AuditResult = Readonly<{ data: AuditResponse; source: "live" | "fallback"; error: string | null }>;

export async function postAudit(
  input: File | ReRunPayload, initialData: AuditResponse, baseUrl = "http://localhost:8000",
): Promise<AuditResult> {
  const fallback = (error: string): AuditResult => ({ data: initialData, source: "fallback", error });
  const init: RequestInit = { method: "POST", credentials: "omit", signal: AbortSignal.timeout(15_000) };
  if (input instanceof File) {
    const invalid = guardFile(input);
    if (invalid) return fallback(invalid);
    const form = new FormData();
    form.append("file", input);
    init.body = form;
  } else {
    const safe = { ...input, issue_note: input.issue_note && redactPII(input.issue_note.slice(0, 500)) };
    init.headers = { "Content-Type": "application/json" };
    init.body = JSON.stringify(safe, (key, v) => (key === "leak_rs" ? undefined : v));
  }
  try {
    const res = await fetch(`${baseUrl}/audit`, init);
    if (!res.ok) return fallback(`Audit failed (HTTP ${res.status}).`);
    const data = (await res.json()) as AuditResponse;
    if (!Array.isArray(data?.rows) || !Number.isFinite(data?.summary?.total_leak_rs))
      return fallback("Unexpected response shape.");
    return { data, source: "live", error: null };
  } catch {
    return fallback("Audit service unreachable.");
  }
}
