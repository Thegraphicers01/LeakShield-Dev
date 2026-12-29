"""Rule cards plus a pure-Python BM25 citation attacher for invoice audit results."""
from __future__ import annotations

import copy
import math
import re
from collections import Counter

_FIELDS = ("id", "effective_note", "tags", "text", "dispute_line")
_CARDS = (
    ("GST_RATE_TRANSITION", "Revised rates from 22 Sep 2025 (Notification 9/2025-CT(Rate)).",
     "gst hsn rate slab tax mismatch overcharge",
     "Main goods slabs are 5%, 18% and 40%, with exceptions. Check the HSN and the rate in force at the time of supply.",
     "Please verify the HSN and GST rate applicable on the supply date and correct any excess tax."),
    ("HSN_PACKAGED_FOOD", "From 22 Sep 2025; confirm the exact tariff entry.",
     "hsn 1905 2106 1806 biscuit namkeen bhujia chocolate food",
     "Biscuits (1905), pre-packaged namkeen (2106) and chocolates (1806) are generally taxed at 5% GST.",
     "Please re-check the GST rate billed on this packaged food HSN; the expected rate is 5%."),
    ("HSN_PERSONAL_CARE", "From 22 Sep 2025; confirm the exact tariff entry.",
     "hsn 3401 3305 3306 soap shampoo hair oil toothpaste",
     "Toilet soap bars (3401), shampoo and hair oil (3305) and toothpaste (3306) are generally taxed at 5% GST.",
     "Please re-check the GST rate billed on this personal care HSN; the expected rate is 5%."),
    ("HSN_AERATED_BEVERAGE", "From 22 Sep 2025; confirm the exact tariff entry.",
     "hsn 2202 aerated carbonated caffeinated soft drink beverage cola",
     "Aerated, carbonated and caffeinated beverages under HSN 2202 are generally taxed at 40% GST.",
     "Please confirm the beverage classification under HSN 2202 and the GST rate applied."),
    ("SHRINKFLATION_NET_QTY", "Legal Metrology (Packaged Commodities) Rules, 2011.",
     "shrinkflation grammage net weight quantity reduced pack mrp unit price",
     "Compare price per gram or ml, not price per pack. A smaller pack alone does not prove a legal violation.",
     "Net quantity has reduced without a matching price change; please revise the rate or confirm the new pack terms."),
    ("UNSPECIFIED_PACK_SIZE", "Internal audit control; verify against the pack label.",
     "unspecified_pack_size unknown missing pack size grammage review",
     "Unit price cannot be compared when pack size is missing. Keep the row under review until it is confirmed.",
     "Please confirm the net quantity per pack in writing so that the billed rate can be verified."),
    ("TRADE_SCHEME_FREE_QTY", "CBIC Circular 92/11/2019-GST; check the written scheme terms.",
     "trade scheme 10+1 free quantity bonus bogo missing shortfall",
     "A buy-more-get-free offer is treated as supply of all units for the price charged. Entitlement depends on agreed terms.",
     "The agreed free quantity under the scheme was not received; please supply it or issue a credit note."),
    ("PROMO_INVOICE_DISCOUNT", "CGST Act section 15(3)(a).",
     "promo promotion discount scheme margin invoice not applied rate",
     "A discount given before or at supply reduces taxable value when it is recorded on the invoice.",
     "The agreed promotional discount is missing from the invoice; please correct it or issue a credit note."),
    ("POST_SUPPLY_DISCOUNT", "Amended section 15(3)(b) applies from 1 Nov 2026; earlier rules differ.",
     "post supply discount rebate later credit note itc reversal payout",
     "A later discount reduces GST value if the supplier issues a credit note and the recipient reverses the related ITC.",
     "Please issue a section 34 credit note for the pending discount so that the related ITC can be reversed."),
    ("SHORT_DELIVERY", "CGST Act sections 16(2)(b) and 34(1).",
     "short_delivery short delivery supply missing shortage received less grn quantity",
     "ITC requires receipt of goods. Record the shortage on the GRN or delivery note and seek correction.",
     "Quantity received is less than quantity billed; please deliver the balance or issue a credit note."),
    ("CREDIT_NOTE_TIME_LIMIT", "CGST Act section 34(2).",
     "credit note pending adjustment return deadline time limit",
     "Declare a GST credit note by 30 November after the supply's financial year, or annual return filing if earlier.",
     "Please issue and report the credit note within the section 34(2) time limit."),
    ("DISPUTE_EVIDENCE", "Commercial practice; note the 180-day payment condition for ITC under section 16(2).",
     "dispute overbilling overcharge price mismatch duplicate leak evidence po payment",
     "Raise disputes in writing with the invoice, purchase order, GRN and calculation. Track payment dates and contract terms.",
     "We dispute the highlighted amount; please review the attached evidence and respond in writing."),
)
RULES: list[dict] = [dict(zip(_FIELDS, card)) for card in _CARDS]

_STOP = frozenset("a an and are as at be by for from if in is it of on or so the to was with".split())
_QUERY_KEYS = ("flags", "reason", "reasons", "issue", "issues", "notes", "description",
               "item", "item_name", "product", "name", "hsn", "scheme")


def _tokenize(text: str) -> list[str]:
    tokens: list[str] = []
    for token in re.findall(r"[a-z0-9]+(?:[_+][a-z0-9]+)*", text.lower()):
        tokens.append(token)
        if "_" in token:
            tokens.extend(token.split("_"))
    return [t for t in tokens if t not in _STOP]


_DOCS = [Counter(_tokenize(f"{r['id']} {r['tags']} {r['text']}")) for r in RULES]
_LENGTHS = [sum(doc.values()) for doc in _DOCS]
_AVG_LENGTH = sum(_LENGTHS) / len(_LENGTHS)
_DF = Counter(term for doc in _DOCS for term in doc)


def rank_rules(query: str, top_k: int = 2) -> list[dict]:
    """Return up to top_k matching rules, best first, each with a BM25 score."""
    if top_k <= 0:
        return []
    k1, b = 1.5, 0.75
    terms = sorted(set(_tokenize(query)))
    scored: list[tuple[float, int]] = []
    for index, (doc, length) in enumerate(zip(_DOCS, _LENGTHS)):
        score = 0.0
        for term in terms:
            tf = doc.get(term, 0)
            if tf:
                idf = math.log(1 + (len(_DOCS) - _DF[term] + 0.5) / (_DF[term] + 0.5))
                score += idf * tf * (k1 + 1) / (tf + k1 * (1 - b + b * length / _AVG_LENGTH))
        if score > 0:
            scored.append((score, index))
    scored.sort(key=lambda pair: (-pair[0], pair[1]))
    return [{**RULES[i], "score": round(s, 4)} for s, i in scored[:top_k]]


def _flatten(value: object) -> str:
    if value is None or isinstance(value, bool):
        return ""
    if isinstance(value, dict):
        return " ".join(f"{k} {_flatten(v)}" for k, v in value.items() if v)
    if isinstance(value, (list, tuple, set)):
        return " ".join(_flatten(v) for v in value)
    return str(value)


def attach_citations(audit_result: dict) -> dict:
    """Return a copy with citations on eligible audit_result["rows"]; input is left unchanged."""
    result = copy.deepcopy(audit_result)
    for row in result.get("rows") or []:
        status = str(row.get("status") or "").upper()
        if status not in {"LEAK", "NEEDS_REVIEW"} and not row.get("flags"):
            continue
        query = " ".join(_flatten(row.get(key)) for key in _QUERY_KEYS)
        row["citations"] = rank_rules(query)
    return result
