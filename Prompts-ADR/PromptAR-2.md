Prompt R2 — contracts/sample_request.json, core/tests/fixtures.json & core/run_check.py

Continuing feat/core-engine. Code only, no prose, <=150 lines total:

1. contracts/sample_request.json — Valid JSON {"rows": [...], "issue_note": ""} payload matching InvoiceRow fields for Mushtaque's POST /audit smoke test.
2. core/tests/fixtures.json — 14 realistic Indian wholesale/kirana rows covering: shrinkflation (1L -> 900ml), 12x500ml pack math, GST slab mismatch, ₹0.50 rounding (CLEAN), duplicate (vendor, inv_id), same inv_id different vendor (not duplicate), credit note, L vs kg (DIMENSION_MISMATCH), first-seen SKU (BASELINE_NEW), 10+1 free/₹0.00 promo line (no fake leak), unspecified "1 CS" (UNSPECIFIED_PACK_SIZE), and short delivery (SHORT_DELIVERY).
3. core/run_check.py — Imports audit_invoices from core.leakshield_core, runs fixtures, asserts expected statuses/flags and total_leak_rs formatting, and exits non-zero on failure.
