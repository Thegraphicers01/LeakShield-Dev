Prompt M2 — api_rules/app.py (FastAPI + JSON/CSV Intake + Security Guards)
**Copy prompt from here**
Continuing feat/api-bm25. Code only, no prose, <=145 lines.
Build api_rules/app.py with FastAPI:

1. GET /health -> {"status": "ok"}.
2. POST /audit accepting either JSON {"rows": [...], "issue_note": optional_str} or a single uploaded .csv/.json file (UploadFile).
3. Security & input guards: reject files > 5 MB or non-.csv/.json extensions (400/413); strip/neutralize CSV formula-injection prefixes (=, +, -, @, \t, \r) on string fields; cap issue_note length (e.g., 500 chars) and never let it alter numeric totals; apply basic CORS for local Next.js dev (localhost:3000).
4. Import audit_invoices from core.leakshield_core (with a clean fallback adapter if core isn't on PYTHONPATH yet, clearly flagged) and pass output through attach_citations. Return the frozen AuditResponse shape.
5. Put 1-line uvicorn and curl commands in the top comment.
