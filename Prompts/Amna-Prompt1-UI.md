Prompt 1 — Tokens, Types, Fixture & Security Helpers :
******Copy the prompt from here****
Branch feat/ui-console. Code only, no prose, <=150 lines total across these files:

1. ui/types/audit.ts — Frozen AuditResponse, AuditRow, Citation, SessionState, and ReRunPayload (with issue_note, never overriding leak_rs).
2. ui/sample_audit.json — Compact Indian wholesale fixture covering LEAK, NEEDS_REVIEW (UNSPECIFIED_PACK_SIZE, DIMENSION_MISMATCH), BASELINE_NEW, CLEAN, CREDIT_NOTE, and SHORT_DELIVERY.
3. ui/lib/security.ts — File guard (.csv/.json, max 5 MB), CSV formula-injection neutralizer (=, +, -, @, \t, \r), client-side PII redactor (masks GSTIN/phone/account hints before optional issue_note re-run), and safe POST /audit fetcher with initialData fallback.
4. Prism white (#FAF9FF/#FFFFFF) + lavender (#7C5DFA/#EDE9FE/#4C1D95) Tailwind tokens comment block.
