"""TC-60: sample DOCX with planted defects -> report."""
import json
from pathlib import Path

from run_poc import offline_transport
from scirevia_analysis.metadata import MetadataClient
from scirevia_analysis.pipeline import build_report

DATA = Path(__file__).parents[1] / "data"


def test_planted_defects_are_in_the_report():
    sources = {int(k): v for k, v in json.loads((DATA / "sample_sources.json").read_text("utf-8")).items()}
    s = build_report(DATA / "sample_thesis.docx", MetadataClient(transport=offline_transport()), sources)["sections"]
    assert s["structure"] == {"abstractFound": True, "references": 5, "citations": 6}
    refs = {r["index"]: r for r in s["references"]}
    assert refs[3]["flag"] == "not_found"
    assert refs[4]["mismatches"][0]["field"] == "year"
    assert not refs[1]["mismatches"] and not refs[2]["mismatches"] and not refs[5]["flag"]
    assert s["consistency"] == {"unused": [5], "missing": [9]}
    assert [c["label"] for c in s["citations"]] == [
        "supported", "supported", "partially_supported", "source_unavailable", "not_assessed", "source_unavailable"]
    assert s["citations"][2]["needsReview"]      # contradiction: the baseline misses it, the warning catches it
