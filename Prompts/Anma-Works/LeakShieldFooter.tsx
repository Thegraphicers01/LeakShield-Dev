"use client";

import Link from "next/link";
import { useState } from "react";
// Assumes a default export with { open, onClose } props.
import PrivacyConcernsModal from "./PrivacyConcernsModal";

const LINKS = [
  ["Data & Privacy", "/privacy"],
  ["Terms", "/terms"],
  ["Contact Us", "/contact"],
  ["About Us", "/about"],
  ["Help", "/help"],
  ["Feedback", "/feedback"],
] as const;

export interface LeakShieldFooterProps {
  agreed?: boolean;
  /** Passing this shows the Agree to Terms checkbox. */
  onAgreeChange?: (agreed: boolean) => void;
  /** id of the login form that requires the checkbox. */
  formId?: string;
}

export default function LeakShieldFooter({ agreed = false, onAgreeChange, formId }: LeakShieldFooterProps) {
  const [open, setOpen] = useState(false);

  return (
    <footer className="w-full border-t border-violet-200 bg-[#FCFCFF] pt-3 text-center text-xs text-slate-500">
      {onAgreeChange && (
        <label className="mb-3 flex items-center justify-center gap-2 text-slate-700">
          <input
            type="checkbox"
            form={formId}
            required
            checked={agreed}
            onChange={(e) => onAgreeChange(e.target.checked)}
            className="h-4 w-4 accent-violet-500"
          />
          <span>
            I agree to the{" "}
            <Link href="/terms" target="_blank" className="text-violet-600 underline">Terms</Link>
          </span>
        </label>
      )}
      <nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-3 gap-y-1">
        {LINKS.map(([label, href]) => (
          <Link key={href} href={href} className="hover:text-violet-600">{label}</Link>
        ))}
      </nav>
      <button type="button" onClick={() => setOpen(true)} className="mt-2 font-medium text-violet-600 hover:underline">
        View Privacy &amp; Concerns
      </button>
      <PrivacyConcernsModal open={open} onClose={() => setOpen(false)} />
    </footer>
  );
}
