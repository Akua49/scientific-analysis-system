"""MetadataClient (FR-11, FR-12): compare a reference with its Crossref record."""
import re
from difflib import SequenceMatcher

import httpx

CROSSREF = "https://api.crossref.org/works"
TITLE_MATCH = 0.85   # starting value, to be calibrated in experiment E2


def _norm(text):
    return re.sub(r"\W+", " ", text.lower()).strip()


def title_similarity(title, raw):
    """Share of the registered title that is found, in order, inside the raw reference."""
    title, raw = _norm(title), _norm(raw)
    if not title:
        return 0.0
    if title in raw:
        return 1.0
    blocks = SequenceMatcher(None, title, raw, autojunk=False).get_matching_blocks()
    return sum(b.size for b in blocks if b.size > 3) / len(title)


def _record(item):
    years = (item.get("issued") or {}).get("date-parts") or [[None]]
    return {"title": (item.get("title") or [""])[0], "year": str(years[0][0] or ""),
            "authors": [a.get("family", "") for a in item.get("author", [])], "doi": item.get("DOI")}


class MetadataClient:
    def __init__(self, mailto=None, transport=None):
        # Crossref asks polite clients to identify themselves (NFR-03)
        agent = "Scirevia/0.2" + (f" (mailto:{mailto})" if mailto else "")
        self.http = httpx.Client(timeout=10, transport=transport, headers={"User-Agent": agent})

    def find(self, ref):
        """Return (record or None, reachable)."""
        try:
            if ref.doi:
                r = self.http.get(f"{CROSSREF}/{ref.doi}")
                if r.status_code == 404:
                    return None, True
                r.raise_for_status()
                return _record(r.json()["message"]), True
            r = self.http.get(CROSSREF, params={"query.bibliographic": ref.raw, "rows": 3})
            r.raise_for_status()
            found = [_record(i) for i in r.json()["message"]["items"]]
            best = max(found, key=lambda x: title_similarity(x["title"], ref.raw), default=None)
            if best and title_similarity(best["title"], ref.raw) >= TITLE_MATCH:
                return best, True
            return None, True
        except (httpx.HTTPError, KeyError, ValueError):
            return None, False


def check_reference(ref, client):
    """Result fields follow src/client/js/mock-report.js, so the References page can show them."""
    record, reachable = client.find(ref)
    result = {"index": ref.index, "raw": ref.raw, "doi": ref.doi, "url": ref.url, "linkStatus": None,
              "httpCode": None, "mismatches": [], "flag": None}
    if not reachable:
        result["flag"] = "not_checked"    # an outage must never look like a fabricated source
    elif record is None:
        result["flag"] = "not_found"
    else:
        if title_similarity(record["title"], ref.raw) < TITLE_MATCH:
            result["mismatches"].append({"field": "title", "inDocument": ref.raw, "found": record["title"]})
        if ref.year and record["year"] and ref.year != record["year"]:
            result["mismatches"].append({"field": "year", "inDocument": ref.year, "found": record["year"]})
        first = record["authors"][0] if record["authors"] else ""
        if first and _norm(first) not in _norm(ref.raw):
            result["mismatches"].append({"field": "authors", "inDocument": ref.raw, "found": first})
    return result
