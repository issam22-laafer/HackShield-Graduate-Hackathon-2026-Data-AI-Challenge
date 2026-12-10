"""HTTP interface for the bundled synthetic claims."""

import logging

from fastapi import FastAPI, Request
from starlette.concurrency import run_in_threadpool
from fastapi.responses import JSONResponse

from vericlaim.engine import ROOT, VALIDATOR, analyze, bundled_claims, read_json
from vericlaim.vision import MAX_BYTES, InvalidPhoto, VisionUnavailable, inspect_photo

app = FastAPI(title="VeriClaim")
log = logging.getLogger(__name__)


@app.get("/api/claims")
def list_claims():
    titles = {row["claim_id"]: row["title"]
              for row in read_json(ROOT / "contracts/demo/claims.json")["claims"]}
    return {"claims": [
        {"claim_id": claim["claim_id"],
         "title": titles.get(claim["claim_id"], claim["incident"]["description"])}
        for claim in bundled_claims()
    ]}


@app.post("/api/claims/{claim_id}/analyze")
def analyze_claim(claim_id: str):
    try:
        claim = next((row for row in bundled_claims()
                      if row["claim_id"] == claim_id), None)
        if claim is None:
            return JSONResponse({"error": {"code": "claim_not_found", "message": "Claim not found."}},
                                status_code=404)
        return analyze(claim)
    except Exception:
        log.exception("Claim analysis failed")
        return JSONResponse({"error": {"code": "analysis_failed", "message": "Claim analysis failed."}},
                            status_code=500)


@app.post("/api/claims/{claim_id}/photo-analysis")
async def analyze_photo(claim_id: str, request: Request):
    """Produce supplemental evidence without changing the coverage decision."""
    if not any(row["claim_id"] == claim_id for row in bundled_claims()):
        return JSONResponse({"error": {"code": "claim_not_found", "message": "Claim not found."}},
                            status_code=404)
    photo = bytearray()
    async for chunk in request.stream():
        if len(photo) + len(chunk) > MAX_BYTES:
            return JSONResponse({"error": {"code": "photo_too_large", "message": "Use a photo up to 8 MiB."}},
                                status_code=413)
        photo.extend(chunk)
    try:
        output = await run_in_threadpool(inspect_photo, bytes(photo))
    except InvalidPhoto as exc:
        return JSONResponse({"error": {"code": "invalid_photo", "message": str(exc)}}, status_code=422)
    except VisionUnavailable as exc:
        log.warning("Vision unavailable for %s", claim_id, exc_info=True)
        return JSONResponse({"error": {"code": "vision_unavailable", "message": str(exc)}}, status_code=503)

    store = {
        "claim_id": claim_id, "domain": "auto", "evidences": output["findings"],
        "fraud": {"score": 0, "signals": []},
        "consistency": {"status": "ambiguous", "issues": []},
    }
    VALIDATOR.validate(store)
    return {"claim_id": claim_id, **output}
