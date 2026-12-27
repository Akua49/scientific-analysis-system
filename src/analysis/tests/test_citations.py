"""TC-20 and TC-21."""
from scirevia_analysis.citations import passages, retrieve, verify, warnings
from scirevia_analysis.structure import Citation

SOURCE = ("Link rot was measured in 1,200 theses. After five years, 31% of the web links no longer opened. "
          "The study did not check the content of working links.")


def test_passages_overlap():
    assert passages("One. Two. Three.") == ["One. Two.", "Two. Three."]


def test_supported_claim_shows_its_fragment():
    r = verify(Citation("c1", "After five years, 31% of the web links no longer opened.", 1), SOURCE)
    assert r["label"] == "supported" and r["sourceFragment"] in SOURCE


def test_unrelated_claim():
    assert verify(Citation("c1", "Penguins live in Antarctica.", 1), SOURCE)["label"] == "not_supported"


def test_missing_source_is_not_an_error_of_the_author():
    r = verify(Citation("c1", "Any claim.", 1), None)
    assert r["label"] == "source_unavailable" and r["reason"]


def test_cross_language_pair_is_not_judged():
    r = verify(Citation("c1", "Через пять лет 31% ссылок не открывался.", 1), SOURCE)
    assert r["label"] == "not_assessed" and r["needsReview"]


def test_warnings():
    fragment, _ = retrieve("The study checked the content of working links.", SOURCE)
    assert "negation_differs" in warnings("The study checked the content of working links.", fragment)
    assert "number_not_in_source" in warnings("45% of links no longer opened.", fragment)


def test_known_limit_opposite_meaning_is_not_detected():
    """Documents the weakness found by evaluate.py. NLI (SCI-24) has to make this test fail."""
    source = "Automatic checking took 6 minutes, while manual checking took 25 minutes."
    r = verify(Citation("c1", "Manual checking took less time than automatic checking.", 1), source)
    assert r["label"] != "not_supported" and r["warnings"] == []
