Prompts for Abdul Rehman (feat/core-engine)
Prompt R1 — Contracts, Package Init & core/leakshield_core.py

Branch feat/core-engine. Code only, no prose, <=270 lines total across:

1. contracts/audit_response.schema.json & core/__init__.py — Frozen AuditResponse shape (summary.total_rows, summary.counts with CLEAN, BASELINE_NEW, LEAK, NEEDS_REVIEW, CREDIT_NOTE, summary.total_leak_rs, and rows[].citations).
2. core/leakshield_core.py (Python 3.10+, Decimal, ROUND_HALF_UP, re, dataclasses, rapidfuzz.fuzz.token_set_ratio):
    i) Same-dimension UNIT_TABLE (mass -> kg, vol -> L, len -> m, count -> unit) + NxM pack parser (e.g., 12x500ml).
   ii) Unexpanded container tokens (cs, case, crate, carton, doz, tin) without NxM -> NEEDS_REVIEW with flag UNSPECIFIED_PACK_SIZE (never fake LEAK).
  iii) Optional received_qty: Optional[Decimal] = None on InvoiceRow: if provided and < qty, flag SHORT_DELIVERY.
   iv) Bundle ₹0.00 promo/bonus lines into same-SKU effective_qty before unit-price math so 10+1 schemes do not trigger fake shrinkflation.
   v) norm_inv_id, clean_sku_name (strip pack/unit tokens), and duplicate check keyed by (vendor_norm, inv_norm).
  vi) GST math check + ₹1.00 rounding tolerance + optional expected_gst_rate slab check.
 vii) Credit notes (qty <= 0 or billed_total < 0) -> CREDIT_NOTE; cross-dimension mismatch -> NEEDS_REVIEW (DIMENSION_MISMATCH); first-seen SKU -> BASELINE_NEW.
viii) Update baseline reference price history ONLY on CLEAN rows.
  ix) Export audit_invoices(rows, history=None, issue_note=None) returning frozen AuditResponse (citations: [] before attachment). No TODOs or stubs.
