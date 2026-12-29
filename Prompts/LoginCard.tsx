"use client";

import { useId, useState, type FormEvent } from "react";
// Assumes default exports; LayoutSkeleton accepts variant="auth".
import LayoutSkeleton from "./LayoutSkeleton";
import LeakShieldFooter from "./LeakShieldFooter";

export type LoginProvider = "google" | "email" | "passkey" | "demo";

export interface LoginCardProps {
  pending?: boolean;
  error?: string | null;
  onPasswordLogin: (username: string, password: string) => void | Promise<void>;
  onProviderLogin: (provider: LoginProvider) => void | Promise<void>;
}

const PROVIDERS: [LoginProvider, string][] = [
  ["google", "Google"],
  ["email", "Email"],
  ["passkey", "Passkey"],
  ["demo", "Demo"],
];
const FIELD = "w-full rounded-lg border border-violet-200 bg-white px-3 py-2 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200";

export default function LoginCard({ pending = false, error, onPasswordLogin, onProviderLogin }: LoginCardProps) {
  const formId = useId();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [warn, setWarn] = useState(false);

  if (pending) return <LayoutSkeleton variant="auth" />;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (agreed) void onPasswordLogin(username.trim(), password);
  };

  const useProvider = (provider: LoginProvider) => {
    setWarn(!agreed);
    if (agreed) void onProviderLogin(provider);
  };

  const message = warn && !agreed ? "Please agree to the Terms to continue." : error;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[#FCFCFF] p-4">
      <h1 className="text-center text-3xl font-bold tracking-widest text-violet-500">LEAKSHIELD</h1>
      <section className="w-full max-w-sm rounded-2xl border border-violet-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="mx-auto mb-4 h-12 w-12 text-violet-400">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c0-4 3.6-6 8-6s8 2 8 6" />
        </svg>
        <form id={formId} onSubmit={submit} className="space-y-3">
          <input className={FIELD} aria-label="Username" placeholder="Username" autoComplete="username" required value={username} onChange={(e) => setUsername(e.target.value)} />
          <input className={FIELD} type="password" aria-label="Password" placeholder="Password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="submit" className="w-full rounded-lg bg-violet-500 py-2 text-sm font-semibold text-white hover:bg-violet-600">
            Log in
          </button>
        </form>
        <div className="my-4 grid grid-cols-2 gap-2">
          {PROVIDERS.map(([id, label]) => (
            <button key={id} type="button" onClick={() => useProvider(id)} className="rounded-lg border border-violet-200 py-2 text-sm text-slate-700 hover:bg-violet-50">
              {label}
            </button>
          ))}
        </div>
        {message && <p role="alert" className="mb-3 text-center text-sm text-red-600">{message}</p>}
        <LeakShieldFooter formId={formId} agreed={agreed} onAgreeChange={setAgreed} />
      </section>
    </main>
  );
}
