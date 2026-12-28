Prompt M1 — api_rules/bm25_rules.py (Rule Cards + Pure-Python BM25 Attacher)
**Copy Prompt from here** 
Branch feat/api-bm25. Code only, no prose, <=150 lines.
Build api_rules/bm25_rules.py (Python 3.10+):

1. Embedded list of 12 Indian GST/HSN, shrinkflation, trade-scheme (10+1/promo), UNSPECIFIED_PACK_SIZE, SHORT_DELIVERY, credit-note, and dispute rule cards (id, effective_note, tags, text,      dispute_line).
2. Pure-Python BM25 scorer rank_rules(query: str, top_k: int = 2) -> list[dict].
3. attach_citations(audit_result: dict) -> dict: attaches citations ONLY to rows with status in {"LEAK", "NEEDS_REVIEW"} (or non-empty flags like SHORT_DELIVERY), and MUST NOT mutate            summary.total_leak_rs, summary.counts, summary.total_rows, or any row's leak_rs. No TODOs or stubs.
