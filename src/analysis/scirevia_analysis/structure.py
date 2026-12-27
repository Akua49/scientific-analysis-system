"""Preprocessing (FR-02, FR-13): abstract, body, reference list and in-text citations."""
import re
from dataclasses import dataclass, field

from docx import Document

ABSTRACT = {"abstract", "аннотация", "аңдатпа", "түйіндеме"}
REFERENCES = {"references", "bibliography", "список литературы", "список использованных источников",
              "әдебиеттер тізімі", "пайдаланылған әдебиеттер тізімі"}
DOI = re.compile(r"10\.\d{4,9}/[^\s\"<>]+", re.I)
URL = re.compile(r"https?://[^\s<>\"]+", re.I)
YEAR = re.compile(r"(?<!\d)(?:19|20)\d{2}(?!\d)")
NUMERIC = re.compile(r"\[(\d[\d\s,;–-]*)(?:,\s*(?:p|pp|с|c|б)\.[^\]]*)?\]")
SENTENCE = re.compile(r"(?<=[.!?])\s+(?=[A-ZА-ЯЁӘҒҚҢӨҰҮҺІ])")


@dataclass
class Reference:
    index: int
    raw: str
    doi: str | None = None
    url: str | None = None
    year: str | None = None


@dataclass
class Citation:
    id: str
    text: str
    refIndex: int


@dataclass
class Structure:
    abstract: str = ""
    body: str = ""
    references: list = field(default_factory=list)
    citations: list = field(default_factory=list)


def read_docx(path):
    """Return the non-empty paragraphs of a DOCX file. Tables are not read yet."""
    return [p.text.strip() for p in Document(path).paragraphs if p.text.strip()]


def _heading(line):
    """Normalise '3. References:' to 'references' so headings can be compared."""
    return re.sub(r"^[\d.\s]+|[:.\s]+$", "", line).lower()


def parse_reference(index, raw):
    raw = re.sub(r"^\s*(?:\[\d+\]|\d+[.)])\s*", "", raw)
    doi = DOI.search(raw)
    doi = doi.group().rstrip(".,;)") if doi else None
    url = URL.search(raw)
    url = url.group().rstrip(".,;)") if url else None
    if url and "doi.org/" in url:
        url = None                       # the same link is already stored as a DOI
    text = URL.sub("", DOI.sub("", raw))  # a DOI may contain a number that looks like a year
    years = YEAR.findall(text)
    return Reference(index, raw, doi, url, years[-1] if years else None)


def expand(numbers):
    """'1, 3-5' -> [1, 3, 4, 5]"""
    result = []
    for part in re.split(r"[,;]", numbers):
        bounds = [int(n) for n in re.findall(r"\d+", part)]
        if len(bounds) == 2 and bounds[0] <= bounds[1] <= bounds[0] + 50:
            result += range(bounds[0], bounds[1] + 1)
        else:
            result += bounds
    return result


def extract_citations(body):
    citations = []
    # Split by paragraph first, otherwise a heading is glued to the next sentence.
    sentences = [s for line in body.split("\n") for s in SENTENCE.split(line)]
    for sentence in sentences:
        for match in NUMERIC.finditer(sentence):
            clean = re.sub(r"\s+([.,;])", r"\1", NUMERIC.sub("", sentence)).strip()
            for n in expand(match.group(1)):
                citations.append(Citation(f"c{len(citations) + 1}", clean, n))
    return citations


def parse(paragraphs):
    """Split the document by headings, then parse references and citations."""
    parts = {"abstract": [], "body": [], "references": []}
    current = "body"
    for line in paragraphs:
        name = _heading(line)
        if name in ABSTRACT:
            current = "abstract"
        elif name in REFERENCES:
            current = "references"
        elif current == "abstract" and re.match(r"^(\d+[.\s]|introduction|введение|кіріспе)", line, re.I):
            current = "body"
        else:
            parts[current].append(line)
    body = "\n".join(parts["body"])
    refs = [parse_reference(i, raw) for i, raw in enumerate(parts["references"], 1)]
    return Structure(" ".join(parts["abstract"]), body, refs, extract_citations(body))


def consistency(structure):
    """FR-13: entries never cited, and citations that point to no entry."""
    listed = {r.index for r in structure.references}
    cited = {c.refIndex for c in structure.citations}
    return {"unused": sorted(listed - cited), "missing": sorted(cited - listed)}
