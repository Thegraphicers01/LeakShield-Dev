Prompt M3 — api_rules/smoke_test.py (Contract & Immutability Check)
**Copy prompt from here**
Continuing feat/api-bm25. Code only, no prose, <=80 lines.
Write api_rules/smoke_test.py using fastapi.testclient.TestClient:

1. Calls GET /health (200).
2. Posts a sample JSON batch and a CSV upload to POST /audit.
3. Asserts frozen AuditResponse keys exist, summary.total_leak_rs is unchanged before vs. after attach_citations, and oversized/bad-extension uploads are rejected.
