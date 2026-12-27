"""CitationVerifier (FR-20, FR-21): find the closest source passage and label the citation.

This is the TF-IDF baseline of experiment E3. Embeddings + NLI (SCI-24) will replace
`similarity`; the input, the output and the evaluation script stay the same.
"""
import re

from sklearn.feature_extraction.text import TfidfVectorizer

LABELS = ["supported", "partially_supported", "not_supported"]
HIGH, LOW = 0.42, 0.08     # best on the synthetic pairs (evaluate.py); recalibrate on real data in E3
NEGATION = re.compile(r"\b(?:not|no|never|without|cannot|не|нет|без|никогда|емес|жоқ)\b|n't\b", re.I)
NUMBER = re.compile(r"\d+(?:[.,]\d+)?")
SENTENCE = re.compile(r"(?<=[.!?])\s+")


def language(text):
    """Very small detector: Kazakh-specific letters, then Cyrillic, else English."""
    if re.search(r"[әғқңөұүһі]", text.lower()):
        return "kk"
    return "ru" if len(re.findall(r"[а-яё]", text.lower())) > len(text) * 0.3 else "en"


def passages(source, size=2):
    """Overlapping windows of `size` sentences."""
    s = [x for x in SENTENCE.split(source.strip()) if x]
    return [" ".join(s[i:i + size]) for i in range(max(1, len(s) - size + 1))]


def similarity(claim, candidates):
    """TF-IDF on character n-grams, which tolerates Russian and Kazakh word endings."""
    matrix = TfidfVectorizer(analyzer="char_wb", ngram_range=(3, 5), sublinear_tf=True).fit_transform(
        [claim] + candidates)
    return (matrix[0] @ matrix[1:].T).toarray()[0]


def retrieve(claim, source):
    parts = passages(source)
    scores = similarity(claim, parts)
    best = int(scores.argmax())
    return parts[best], float(scores[best])


def threshold_label(score, high=HIGH, low=LOW):
    return LABELS[0] if score >= high else LABELS[1] if score >= low else LABELS[2]


def warnings(claim, fragment):
    """Signals that word overlap cannot see. They ask for human review, they do not decide."""
    found = []
    if language(claim) != language(fragment):
        found.append("cross_language")
    if bool(NEGATION.search(claim)) != bool(NEGATION.search(fragment)):
        found.append("negation_differs")
    if set(NUMBER.findall(claim)) - set(NUMBER.findall(fragment)):
        found.append("number_not_in_source")
    return found


def verify(citation, source, source_url=None, source_type="abstract"):
    if not source:
        return {"id": citation.id, "refIndex": citation.refIndex, "text": citation.text,
                "label": "source_unavailable", "reason": "no open text for this source",
                "score": None, "sourceFragment": None, "needsReview": True, "warnings": []}
    fragment, score = retrieve(citation.text, source)
    warn = warnings(citation.text, fragment)
    if "cross_language" in warn:
        # Word overlap is always near zero here, so "not supported" would be a false accusation.
        return {"id": citation.id, "refIndex": citation.refIndex, "text": citation.text,
                "label": "not_assessed", "reason": "source is in another language",
                "score": None, "sourceFragment": None, "needsReview": True, "warnings": warn}
    return {"id": citation.id, "refIndex": citation.refIndex, "text": citation.text,
            "label": threshold_label(score), "score": round(score, 3), "sourceFragment": fragment,
            "sourceType": source_type, "sourceUrl": source_url, "needsReview": bool(warn), "warnings": warn}
