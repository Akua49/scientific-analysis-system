"""Rehearsal of experiment E3 on the synthetic pairs (see data/make_pairs.py)."""
import itertools
import json
from collections import Counter
from pathlib import Path

from sklearn.metrics import confusion_matrix, f1_score

from scirevia_analysis.citations import LABELS, retrieve, threshold_label, warnings

HERE = Path(__file__).parent
GRID = [i / 100 for i in range(2, 80, 2)]


def macro(gold, pred):
    return f1_score(gold, pred, labels=LABELS, average="macro", zero_division=0)


def tune(rows):
    """Best (high, low) thresholds on the given rows."""
    gold = [r["label"] for r in rows]
    return max(((h, l) for h, l in itertools.product(GRID, GRID) if l < h),
               key=lambda t: macro(gold, [threshold_label(r["score"], *t) for r in rows]))


def main():
    rows = json.loads((HERE / "data/pairs.json").read_text("utf-8"))
    for r in rows:
        fragment, r["score"] = retrieve(r["claim"], r["sourceText"])
        r["warnings"] = warnings(r["claim"], fragment)
    # Leave one source out: thresholds and the majority class never see the source they are tested on.
    for source in {r["source"] for r in rows}:
        train = [r for r in rows if r["source"] != source]
        thresholds = tune(train)
        majority = Counter(r["label"] for r in train).most_common(1)[0][0]
        for r in rows:
            if r["source"] == source:
                r["pred"], r["majority"] = threshold_label(r["score"], *thresholds), majority

    def score(part):
        gold = [r["label"] for r in part]
        return {"n": len(part), "tfidf": round(macro(gold, [r["pred"] for r in part]), 3),
                "majority": round(macro(gold, [r["majority"] for r in part]), 3),
                "accuracy": round(sum(r["label"] == r["pred"] for r in part) / len(part), 3)}

    same = [r for r in rows if r["claimLang"] == r["sourceLang"]]
    cross = [r for r in rows if r["claimLang"] != r["sourceLang"]]
    wrong = [r for r in rows if r["pred"] != r["label"]]
    # The dangerous error: the system says "supported" and the source does not support the claim.
    false_ok = [r for r in rows if r["pred"] == "supported" and r["label"] == "not_supported"]
    result = {
        "note": "Synthetic development pairs with draft labels. Not evidence for FR-21.",
        "all": score(rows), "sameLanguage": score(same), "crossLanguage": score(cross),
        "thresholdsOnAllPairs": tune(rows),
        "confusion": {"labels": LABELS, "rowsAreGold": confusion_matrix(
            [r["label"] for r in rows], [r["pred"] for r in rows], labels=LABELS).tolist()},
        "falseSupported": {"count": len(false_ok), "flaggedForReview": sum(bool(r["warnings"]) for r in false_ok)},
        "warnings": {"flagged": sum(bool(r["warnings"]) for r in rows),
                     "errors": len(wrong), "errorsFlagged": sum(bool(r["warnings"]) for r in wrong)},
        "errors": [{k: r[k] for k in ("id", "claim", "label", "pred", "score", "warnings")} for r in wrong],
    }
    (HERE / "out").mkdir(exist_ok=True)
    (HERE / "out/evaluation.json").write_text(json.dumps(result, ensure_ascii=False, indent=1), "utf-8")
    print(json.dumps({k: v for k, v in result.items() if k != "errors"}, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
