"""TC-02 and TC-13."""
from scirevia_analysis.structure import consistency, expand, extract_citations, parse, parse_reference


def test_expand_ranges_and_lists():
    assert expand("1, 3-5") == [1, 3, 4, 5]
    assert expand("2; 7") == [2, 7]


def test_reference_apa_doi_and_year():
    r = parse_reference(1, "[1] Klein M. (2014). Scholarly context. PLoS ONE. https://doi.org/10.1371/journal.pone.0115253.")
    assert (r.doi, r.url, r.year) == ("10.1371/journal.pone.0115253", None, "2014")


def test_reference_gost():
    r = parse_reference(2, "2. Иванов И.И. Методы анализа // Вестник. – 2021. – № 3. – С. 15–22. – URL: https://example.com/a.")
    assert (r.url, r.year, r.doi) == ("https://example.com/a", "2021", None)


def test_doi_digits_are_not_a_year():
    assert parse_reference(1, "Title. doi:10.48550/arXiv.2005.14165").year is None


def test_citation_with_page_and_range():
    c = extract_citations("First claim [2, p. 14]. Второе утверждение [3-4].")
    assert [(x.refIndex, x.text) for x in c] == [
        (2, "First claim."), (3, "Второе утверждение."), (4, "Второе утверждение.")]


def test_heading_is_not_glued_to_the_claim():
    assert [c.text for c in extract_citations("2. Methods\nLinks break often [1].")] == ["Links break often."]


def test_headings_in_three_languages():
    for abstract, refs in [("Abstract", "References"), ("Аннотация", "Список литературы"),
                           ("Аңдатпа", "Пайдаланылған әдебиеттер тізімі")]:
        s = parse([abstract, "Short text.", "1. Intro", "Claim [1].", refs, "[1] Author. Title. 2020."])
        assert s.abstract == "Short text." and len(s.references) == 1 and len(s.citations) == 1


def test_five_planted_inconsistencies_are_found():
    body = "A [1]. B [2]. C [8]. D [9]."
    s = parse([body, "References"] + [f"[{i}] Author. Title {i}. 2020." for i in range(1, 6)])
    assert consistency(s) == {"unused": [3, 4, 5], "missing": [8, 9]}
