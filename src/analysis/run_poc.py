"""Run the PoC on one DOCX. Offline by default; --live sends reference data to api.crossref.org.

python run_poc.py data/sample_thesis.docx [--live --mailto you@astanait.edu.kz]
"""
import argparse
import html
import json
import time
from pathlib import Path

import httpx

from scirevia_analysis.metadata import MetadataClient
from scirevia_analysis.pipeline import build_report

HERE = Path(__file__).parent


def offline_transport():
    works = json.loads((HERE / "data/crossref_offline.json").read_text("utf-8"))

    def reply(request):
        if request.url.path == "/works":
            return httpx.Response(200, json={"message": {"items": works}})
        doi = request.url.path.removeprefix("/works/").lower()
        hit = next((w for w in works if w["DOI"] and w["DOI"] == doi), None)
        return httpx.Response(200, json={"message": hit}) if hit else httpx.Response(404)
    return httpx.MockTransport(reply)


def to_html(report):
    esc = lambda x: html.escape(str(x if x is not None else "–"))
    row = lambda cells: "<tr>" + "".join(f"<td>{esc(c)}</td>" for c in cells) + "</tr>"
    s = report["sections"]
    refs = "".join(row([r["index"], r["raw"], r["flag"] or ("mismatch: " + ", ".join(
        f"{m['field']} {m['inDocument']} / {m['found']}" for m in r["mismatches"]) if r["mismatches"] else "ok")])
        for r in s["references"])
    cites = "".join(row([c["refIndex"], c["text"], c["label"], c["score"], c["sourceFragment"] or c.get("reason"),
                         ", ".join(c["warnings"]) or ("yes" if c["needsReview"] else "no")]) for c in s["citations"])
    style = ("body{font:15px Arial;margin:32px;color:#1d1d1f}table{border-collapse:collapse;margin-bottom:24px}"
             "td,th{border:1px solid #ccc;padding:6px 9px;text-align:left;vertical-align:top}th{background:#eaf3fc}")
    return (f"<!doctype html><meta charset=utf-8><title>Scirevia PoC report</title><style>{style}</style>"
            f"<h1>Scirevia PoC report</h1><h2>References</h2><table><tr><th>#<th>Entry<th>Result</tr>{refs}</table>"
            f"<p>Never cited: {esc(s['consistency']['unused'])}. Cited but not listed: {esc(s['consistency']['missing'])}.</p>"
            f"<h2>Citations</h2><table><tr><th>Ref<th>Claim<th>Label<th>Score<th>Closest fragment<th>Human review</tr>{cites}</table>")


def main():
    a = argparse.ArgumentParser()
    a.add_argument("docx")
    a.add_argument("--live", action="store_true")
    a.add_argument("--mailto")
    args = a.parse_args()
    client = MetadataClient(args.mailto, None if args.live else offline_transport())
    sources = {int(k): v for k, v in json.loads((HERE / "data/sample_sources.json").read_text("utf-8")).items()}
    start = time.perf_counter()
    report = build_report(args.docx, client, sources)
    seconds = time.perf_counter() - start
    out = HERE / "out"
    out.mkdir(exist_ok=True)
    (out / "report.json").write_text(json.dumps(report, ensure_ascii=False, indent=1), "utf-8")
    (out / "report.html").write_text(to_html(report), "utf-8")
    print(f"{seconds:.2f} s;", json.dumps(report["summary"]), "-> out/report.json, out/report.html")


if __name__ == "__main__":
    main()
