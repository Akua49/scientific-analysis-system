"""FastAPI app that follows docs/api/openapi-analysis.yaml: answer 202, then call the server back."""
import hmac
import os

import httpx
from fastapi import BackgroundTasks, Depends, FastAPI, Header, HTTPException
from pydantic import BaseModel, Field

from .citations import verify
from .structure import Citation

app = FastAPI(title="Scirevia Analysis Service", version="0.2.0-poc")


class CitationIn(BaseModel):
    id: str
    text: str = Field(min_length=1, max_length=5000)
    refIndex: int


class CitationsRequest(BaseModel):
    jobId: str = Field(pattern=r"^[\w-]{1,64}$")
    citations: list[CitationIn]
    # PoC only: the caller passes source texts. SCI-23 will fetch them by DOI.
    sources: dict[int, str] = {}


def check_secret(x_internal_secret: str = Header(default="")):
    secret = os.environ.get("INTERNAL_SECRET", "")
    if not secret or not hmac.compare_digest(secret, x_internal_secret):
        raise HTTPException(401, "Invalid internal secret")


def send_result(job_id, payload):
    base = os.environ.get("SERVER_URL", "http://server:3000")
    transport = httpx.HTTPTransport(retries=3)
    with httpx.Client(transport=transport, timeout=10) as client:
        client.post(f"{base}/internal/jobs/{job_id}/result", json=payload,
                    headers={"X-Internal-Secret": os.environ["INTERNAL_SECRET"]}).raise_for_status()


def run_citations(req):
    payload = {"check": "citations", "status": "done", "error": None, "results": []}
    try:
        payload["results"] = [verify(Citation(c.id, c.text, c.refIndex), req.sources.get(c.refIndex))
                              for c in req.citations]
    except Exception as error:          # one failed check must not break the report (NFR-04)
        payload.update(status="failed", error=type(error).__name__, results=[])
    send_result(req.jobId, payload)


@app.get("/health")
def health():
    return {"status": "ok", "models": {"citations": "tfidf-char-3-5 (baseline)"}}


@app.post("/analyze/citations", status_code=202, dependencies=[Depends(check_secret)])
def analyze_citations(req: CitationsRequest, tasks: BackgroundTasks):
    tasks.add_task(run_citations, req)
    return {"jobId": req.jobId, "status": "queued"}
