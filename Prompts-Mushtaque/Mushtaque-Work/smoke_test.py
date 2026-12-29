"""Contract & immutability smoke test: python api_rules/smoke_test.py (or pytest)."""
import sys
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from fastapi.testclient import TestClient
from api_rules import app as api

# ASSUMED: match these to app.py and core/leakshield_core before trusting a result
RESPONSE_KEYS = {"rows", "summary"}
SUMMARY_KEYS = {"total_leak_rs"}
JSON_KEY, UPLOAD_FIELD = "invoices", "file"
MAX_BYTES = getattr(api, "MAX_UPLOAD_BYTES", 5 * 1024 * 1024)
ROW = {"invoice_no": "INV-001", "sku": "BISC-100", "hsn": "1905",
       "qty": 10, "unit_price": 100.0, "gst_rate": 28.0}
CSV = (",".join(ROW) + "\n" + ",".join(map(str, ROW.values())) + "\n").encode()

client = TestClient(api.app)


def post_json():
    return client.post("/audit", json={JSON_KEY: [ROW]})


def upload(name="batch.csv", data=CSV):
    return client.post("/audit", files={UPLOAD_FIELD: (name, data, "text/csv")})


def check_contract(res):
    assert res.status_code == 200, f"{res.status_code}: {res.text[:300]}"
    body = res.json()
    assert RESPONSE_KEYS <= body.keys(), f"missing: {RESPONSE_KEYS - body.keys()}"
    assert SUMMARY_KEYS <= body["summary"].keys(), f"summary has: {list(body['summary'])}"
    return body


def test_health():
    assert client.get("/health").status_code == 200


def test_json_batch():
    check_contract(post_json())


def test_csv_upload():
    check_contract(upload())


def test_citations_keep_total():
    for send in (post_json, upload):
        passthrough = lambda x, *a, **k: x
        with patch.object(api, "attach_citations", side_effect=passthrough) as stub:
            before = check_contract(send())["summary"]["total_leak_rs"]
        assert stub.called, "/audit never called attach_citations"
        after = check_contract(send())["summary"]["total_leak_rs"]
        assert before > 0, "ROW must produce a leak, or this check proves nothing"
        assert before == after, f"total_leak_rs changed: {before} -> {after}"


def test_bad_extension_rejected():
    res = upload("batch.exe")
    assert res.status_code in (400, 415, 422), res.status_code


def test_oversized_rejected():
    header, row = CSV.split(b"\n", 1)
    big = header + b"\n" + row * (MAX_BYTES // len(row) + 1)
    res = upload("big.csv", big)
    assert res.status_code in (400, 413, 422), res.status_code


if __name__ == "__main__":
    for name, fn in list(globals().items()):
        if name.startswith("test_"):
            fn()
            print("PASS", name)
