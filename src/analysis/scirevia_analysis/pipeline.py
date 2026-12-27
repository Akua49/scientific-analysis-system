"""Thin end-to-end run: DOCX -> structure -> references -> citations -> report."""
from .citations import verify
from .metadata import check_reference
from .structure import consistency, parse, read_docx


def build_report(path, client, sources, job_id="local"):
    """`sources` maps a reference index to open source text (abstract or full text)."""
    s = parse(read_docx(path))
    by_index = {r.index: r for r in s.references}
    refs = [check_reference(r, client) for r in s.references]
    cites = []
    for c in s.citations:
        ref = by_index.get(c.refIndex)
        url = f"https://doi.org/{ref.doi}" if ref and ref.doi else None
        cites.append(verify(c, sources.get(c.refIndex), url))
    bad_refs = sum(bool(r["flag"] or r["mismatches"]) for r in refs)
    bad_cites = sum(c["label"] != "supported" or c["needsReview"] for c in cites)
    links = consistency(s)
    return {"jobId": job_id,
            "summary": {"references": {"issues": bad_refs + len(links["unused"]) + len(links["missing"])},
                        "citations": {"issues": bad_cites}},
            "sections": {"structure": {"abstractFound": bool(s.abstract), "references": len(refs),
                                       "citations": len(cites)},
                         "references": refs, "consistency": links, "citations": cites}}
