Prompt R3 — bench.py (Low-Spec Telemetry & Merge Gate)

Continuing feat/core-engine. Code only, no prose, <=85 lines:

1. Write bench.py targeting low-end CPUs (tuned for an Intel Core i3-6006U workflow).
2. Loads core/tests/fixtures.json, runs audit_invoices + attach_citations (with a no-op fallback if api_rules isn't merged yet) 5 times, and prints one compact line/block: avg_ms, auto_normalized_pct, needs_review_pct, leak_rows, total_leak_rs.
3. Also verifies immutability: total_leak_rs and summary.counts before attach_citations equal values after attach_citations.
