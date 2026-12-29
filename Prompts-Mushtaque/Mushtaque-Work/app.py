# run:  uvicorn api_rules.app:app --reload --port 8000
# curl: curl -F "file=@invoices.csv" -F "issue_note=short weight" http://localhost:8000/audit
# ASSUMED (verify): audit_invoices(rows) -> AuditResponse|dict; attach_citations(result) -> result
import csv, io, json, logging, math
from typing import Any
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict
from starlette.datastructures import UploadFile

MAX_BYTES, MAX_NOTE = 5 * 1024 * 1024, 500
MAX_BODY = MAX_BYTES + 64 * 1024  # allowance for multipart framing and the note
BAD_PREFIXES = ("=", "+", "-", "@", "\t", "\r")
log = logging.getLogger("api_rules")

try:
    from core import leakshield_core as core
    audit_invoices, FALLBACK = core.audit_invoices, False
    CoreResponse = getattr(core, "AuditResponse", None)
except ModuleNotFoundError as exc:
    if exc.name not in ("core", "core.leakshield_core"):
        raise  # core exists but one of its dependencies is missing
    FALLBACK, CoreResponse = True, None
    log.warning("FALLBACK ADAPTER: core.leakshield_core missing, NO AUDIT IS PERFORMED")

    class AuditResponse(BaseModel):  # placeholder, NOT the real frozen contract
        model_config = ConfigDict(frozen=True)
        rows: list[dict[str, Any]]
        totals: dict[str, float] = {}
        fallback: bool = True

    def audit_invoices(rows):
        return AuditResponse(rows=rows)

try:
    from api_rules.bm25_rules import attach_citations
except ModuleNotFoundError as exc:
    if exc.name not in ("api_rules", "api_rules.bm25_rules") or not FALLBACK:
        raise  # never serve a real audit without citations
    log.warning("FALLBACK ADAPTER: bm25_rules missing, no citations attached")
    attach_citations = lambda result: result

app = FastAPI(title="Invoice Audit API")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:3000"],
                   allow_methods=["GET", "POST"], allow_headers=["Content-Type"])

def clean(value: Any) -> Any:
    if isinstance(value, dict):
        return {clean(k): clean(v) for k, v in value.items()}
    if isinstance(value, list):
        return [clean(v) for v in value]
    if not isinstance(value, str):
        return value
    try:
        if math.isfinite(float(value)):
            return value.strip()  # keep signed numbers such as "-120.50"
    except ValueError:
        pass
    while value.startswith(BAD_PREFIXES) or value[:1].isspace():
        value = value[1:]
    return value

def reject_constant(name: str):
    raise ValueError(f"{name} is not allowed")

def parse_json(data: bytes) -> Any:
    return json.loads(data.decode("utf-8-sig"), parse_constant=reject_constant)

def parse_csv(data: bytes) -> list[dict]:
    rows = list(csv.DictReader(io.StringIO(data.decode("utf-8-sig"), newline=""), strict=True))
    if any(None in row for row in rows):
        raise ValueError("row has more fields than the header")
    return rows

async def read_capped(request: Request) -> bytes:
    body = bytearray()
    async for chunk in request.stream():
        body += chunk
        if len(body) > MAX_BODY:
            raise HTTPException(413, "payload exceeds 5 MB")
    return bytes(body)

async def read_input(request: Request) -> tuple[Any, Any]:
    body = await read_capped(request)
    request._body = body  # lets Starlette parse the already-capped body
    kind = request.headers.get("content-type", "").split(";")[0].strip().lower()
    if kind == "application/json":
        if len(body) > MAX_BYTES:
            raise HTTPException(413, "payload exceeds 5 MB")
        payload = parse_json(body)
        if not isinstance(payload, dict):
            raise ValueError("body must be an object")
        return payload.get("rows"), payload.get("issue_note")
    if kind != "multipart/form-data":
        raise HTTPException(400, "send application/json or multipart/form-data")
    async with request.form(max_files=1, max_fields=5) as form:
        files = [v for _, v in form.multi_items() if isinstance(v, UploadFile)]
        if len(files) != 1:
            raise HTTPException(400, "upload exactly one file")
        name = (files[0].filename or "").lower()
        if not name.endswith((".csv", ".json")):
            raise HTTPException(400, "only .csv or .json files are accepted")
        data = await files[0].read(MAX_BYTES + 1)
        if len(data) > MAX_BYTES:
            raise HTTPException(413, "file exceeds 5 MB")
        if name.endswith(".csv"):
            return parse_csv(data), form.get("issue_note")
        payload = parse_json(data)
        if isinstance(payload, dict):
            return payload.get("rows"), form.get("issue_note", payload.get("issue_note"))
        return payload, form.get("issue_note")

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/audit")
async def audit(request: Request):
    try:
        rows, note = await read_input(request)
        if note is not None and not isinstance(note, str):
            raise ValueError("issue_note must be a string")
        if not isinstance(rows, list) or not rows or not all(isinstance(r, dict) for r in rows):
            raise ValueError("rows must be a non-empty list of objects")
        rows = clean(rows)
    except (ValueError, csv.Error, RecursionError) as exc:
        raise HTTPException(400, f"invalid input: {exc}") from exc
    note = clean(note or "")[:MAX_NOTE]
    # The note is deliberately NOT passed to the core, so it cannot change totals.
    log.info("audit: %d rows, note length %d", len(rows), len(note))
    result = attach_citations(audit_invoices(rows))
    return CoreResponse.model_validate(result, from_attributes=True) if CoreResponse else result
