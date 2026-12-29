"use client";
import { FormEvent, useEffect, useRef, useState } from "react";

const SECTIONS = {
  take: ["What We Take", "Invoice IDs", "Vendor", "Item", "Quantity and unit",
    "Received quantity (optional)", "GST/HSN", "Redacted issue notes"],
  cannot: ["What We Cannot Take", "Bank passwords", "CVVs", "Biometric or face data",
    "Clinical necessity verdicts", "Never enter any of these in notes or uploads."],
  security: ["Security Path", "HttpOnly, SameSite=Lax, Secure cookies", "CSRF and rate-limit boundary",
    "5 MB file size check", "CSV formula neutralization", "Deterministic math lock"],
  privacy: ["Data & Privacy", "Upload only the fields needed for an audit.", "Redact personal details from notes."],
  terms: ["Terms", "Results are audit aids, not legal, tax or clinical advice.",
    "Verify flagged amounts against source invoices before acting."],
  contact: ["Contact Us", "Contact your deployment administrator."],
  about: ["About Us", "An invoice audit console for checking billing lines against GST/HSN rules."],
  help: ["Help", "Upload a CSV or JSON file (up to 5 MB), run the audit, then review each citation."],
  feedback: ["Feedback", "Saved in this browser tab's session only. It is not sent to anyone."],
} as const;

export type PrivacySection = keyof typeof SECTIONS;
type Props = { open: boolean; onClose: () => void; initialSection?: PrivacySection };
const KEY = "feedbackQueue";

function readQueue(): string[] {
  try {
    const value: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return [];
  }
}

export default function PrivacyConcernsModal({ open, onClose, initialSection = "take" }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState<PrivacySection>(initialSection);
  const [draft, setDraft] = useState("");
  const [queue, setQueue] = useState<string[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = ref.current;
    if (!open) return dialog?.close();
    setTab(initialSection);
    setQueue(readQueue());
    if (!dialog?.open) dialog?.showModal();
  }, [open, initialSection]);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!draft.trim()) return;
    const next = [...queue, draft.trim()].slice(-20);
    try {
      sessionStorage.setItem(KEY, JSON.stringify(next));
      setQueue(next);
      setDraft("");
      setError("");
    } catch {
      setError("Could not save feedback in this browser.");
    }
  }

  const [title, ...items] = SECTIONS[tab];

  return (
    <dialog ref={ref} onClose={onClose} aria-label="Privacy and concerns"
      className="m-auto w-[min(48rem,95vw)] rounded-xl p-0 backdrop:bg-black/50 dark:bg-slate-900 dark:text-slate-100">
      <div className="flex max-h-[85vh] flex-col">
        <header className="flex items-center justify-between border-b p-4">
          <h2 className="text-lg font-semibold">Privacy &amp; Concerns</h2>
          <button type="button" onClick={onClose} aria-label="Close">✕</button>
        </header>
        <div className="flex min-h-0 flex-col sm:flex-row">
          <nav aria-label="Sections" className="flex shrink-0 gap-1 overflow-auto p-2 sm:w-48 sm:flex-col">
            {(Object.keys(SECTIONS) as PrivacySection[]).map((key) => (
              <button key={key} type="button" onClick={() => setTab(key)} aria-current={tab === key}
                className={`whitespace-nowrap rounded px-3 py-2 text-left text-sm ${
                  tab === key ? "bg-slate-200 font-medium dark:bg-slate-700" : ""}`}>
                {SECTIONS[key][0]}
              </button>
            ))}
          </nav>
          <section className="min-h-64 flex-1 overflow-y-auto p-4">
            <h3 className="mb-3 font-semibold">{title}</h3>
            <ul className="list-disc space-y-1 pl-5 text-sm">
              {items.map((item) => <li key={item}>{item}</li>)}
            </ul>
            {tab === "feedback" && (
              <form onSubmit={submit} className="mt-4 space-y-2">
                <textarea value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={500}
                  aria-label="Your feedback" className="w-full rounded border bg-transparent p-2 text-sm" />
                <button type="submit" className="rounded bg-slate-900 px-4 py-2 text-sm text-white">
                  Add to queue
                </button>
                {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
                <p className="text-xs">{queue.length} queued</p>
                <ul className="space-y-1 text-sm">
                  {queue.map((entry, i) => <li key={i} className="break-words">{entry}</li>)}
                </ul>
              </form>
            )}
          </section>
        </div>
      </div>
    </dialog>
  );
}
