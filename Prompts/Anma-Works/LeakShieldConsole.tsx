"use client";
// ASSUMED, check against repo: validateUpload() in lib/security, LayoutSkeleton `variant`, row fields below, form fields `file`/`issue`.
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import LayoutSkeleton from "./LayoutSkeleton";
import { validateUpload } from "../lib/security";

export type Row = { id: string; item: string; status: string; leak_rs: number; short_qty: number; flags: string[]; citations: { rule_id: string; title: string }[] };
export type Audit = { rows: Row[]; summary: { total_leak_rs: number }; analysis?: string };

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
const MENU = ["Records", "Files Uploaded", "Summary", "Analysis", "About Us", "Help"];
const card = "rounded-2xl border border-violet-100 bg-white p-4";
const hover = "transition-colors duration-150 hover:bg-violet-50";
const btn = `rounded-xl px-3 py-2 text-left ${hover}`;
const rs = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export default function LeakShieldConsole({ initialData }: { initialData: Audit }) {
  const router = useRouter();
  const [data, setData] = useState<Audit>(initialData);
  const [file, setFile] = useState<File | null>(null);
  const [issue, setIssue] = useState("");
  const [note, setNote] = useState("Sample data");
  const [menu, setMenu] = useState(false);
  const [session, setSession] = useState(false);
  const [busy, setBusy] = useState(false);
  const [picked, setPicked] = useState<Row | null>(null);
  const request = useRef<AbortController | null>(null);

  const reset = () => {
    request.current?.abort();
    request.current = null;
    setData(initialData); setFile(null); setIssue(""); setNote("Sample data");
    setPicked(null); setMenu(false); setBusy(false);
  };

  const pick = (input: HTMLInputElement) => {
    const next = input.files?.[0];
    input.value = "";
    if (!next) return;
    const check = validateUpload(next);
    setFile(check.ok ? next : null);
    setNote(check.ok ? `${next.name} ready` : check.error ?? "File rejected");
  };

  const rerun = async () => {
    request.current?.abort();
    const ctrl = (request.current = new AbortController());
    setBusy(true); setPicked(null);
    const body = new FormData();
    if (file) body.append("file", file);
    body.append("issue", issue);
    try {
      const res = await fetch(`${API}/audit`, { method: "POST", body, signal: ctrl.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json: Audit = await res.json();
      if (!Array.isArray(json.rows) || !json.summary) throw new Error("unexpected response");
      if (request.current !== ctrl) return;
      setData(json); setNote("Audit complete");
    } catch (e) {
      if (request.current !== ctrl) return;
      setData(initialData);
      setNote(`Audit failed (${(e as Error).message}). Showing sample data, not your file.`);
    }
    setBusy(false);
  };

  const statuses = data.rows.reduce<Record<string, number>>((m, r) => ({ ...m, [r.status]: (m[r.status] ?? 0) + 1 }), {});
  const short = data.rows.filter((r) => r.short_qty > 0).length;

  return (
    <div className="min-h-screen bg-[#fbfaff] p-4 text-slate-800">
      <header className="flex gap-2">
        <button aria-label="Menu" aria-expanded={menu} className={btn} onClick={() => setMenu(!menu)}>☰</button>
        <button aria-label="Toggle session" aria-pressed={session} className={`h-10 w-10 rounded-full bg-violet-200 ${hover}`}
          onClick={() => { reset(); setSession(!session); }}>👤</button>
      </header>

      {menu && (
        <div className="fixed inset-0 z-20 bg-black/20" onClick={() => setMenu(false)}>
          <nav className="flex h-full w-64 flex-col bg-white p-4" onClick={(e) => e.stopPropagation()}>
            {MENU.map((m) => <a key={m} href={`#${m.toLowerCase().replace(/ /g, "-")}`} className={btn} onClick={() => setMenu(false)}>{m}</a>)}
            <button className={`${btn} mt-auto border-t`} onClick={() => { reset(); router.replace("/login"); }}>Logout</button>
          </nav>
        </div>
      )}

      {session ? <LayoutSkeleton variant="auth" /> : (
        <main className="mt-4 grid gap-4 lg:grid-cols-[1fr_20rem]">
          <section className="space-y-4">
            <div className={`${card} flex flex-wrap items-center gap-2`}>
              <label className={`cursor-pointer text-2xl ${btn}`}>+
                <input type="file" accept=".csv,.json" className="sr-only" onChange={(e) => pick(e.target)} />
              </label>
              <textarea aria-label="Describe the issue" placeholder="Describe the issue…" rows={1} maxLength={500}
                value={issue} onChange={(e) => setIssue(e.target.value)} className="min-w-0 flex-1 resize-y outline-violet-300" />
              <button disabled={busy} onClick={rerun} className="rounded-xl bg-violet-600 px-4 py-2 text-white transition-colors duration-150 hover:bg-violet-700 disabled:opacity-50">Re-run</button>
              <p role="status" className="w-full text-xs text-slate-500">{note}</p>
            </div>

            <div id="records" className={card}>
              {busy ? <LayoutSkeleton variant="console" /> : data.rows.map((r) => (
                <button key={r.id} onClick={() => setPicked(r)} className={`grid w-full grid-cols-3 border-b ${btn}`}>
                  <span>{r.item}</span><span>{r.status}</span><span className="text-right">{rs(r.leak_rs)}</span>
                </button>
              ))}
            </div>
          </section>

          <aside className="space-y-3">
            {busy ? <LayoutSkeleton variant="console" /> : (
              <>
                <div className={card}>Leak total<p className="text-2xl font-bold">{rs(data.summary.total_leak_rs)}</p></div>
                <div className={card}>Status breakdown{Object.entries(statuses).map(([s, n]) => <p key={s} className="flex justify-between"><span>{s}</span><b>{n}</b></p>)}</div>
                <div className={card}>Short deliveries<p className="text-2xl font-bold">{short}</p></div>
                <h2 id="summary" className="font-semibold">Summary</h2>
                <p>{data.rows.length} rows audited, {short} short-delivered, {rs(data.summary.total_leak_rs)} leaked.</p>
                <h2 id="analysis" className="font-semibold">Analysis</h2>
                <p>{data.analysis ?? "No analysis returned."}</p>
              </>
            )}
          </aside>
        </main>
      )}

      {picked && (
        <div className="fixed inset-0 z-10 bg-black/20" onClick={() => setPicked(null)}>
          <aside role="dialog" aria-label="Evidence" className="ml-auto h-full w-full max-w-sm overflow-y-auto bg-white p-5" onClick={(e) => e.stopPropagation()}>
            <button className={btn} onClick={() => setPicked(null)}>✕ Close</button>
            <h2 className="text-lg font-semibold">{picked.item}</h2>
            <h3 className="mt-4 font-medium">Flags</h3>
            <ul className="list-disc pl-5">{picked.flags.map((f) => <li key={f}>{f}</li>)}</ul>
            <h3 className="mt-4 font-medium">Citations</h3>
            {picked.citations.map((c) => <p key={c.rule_id} className={`${card} mt-2`}><b>{c.rule_id}</b> {c.title}</p>)}
          </aside>
        </div>
      )}
    </div>
  );
}
