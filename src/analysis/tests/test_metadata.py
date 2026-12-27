"""TC-11 and TC-12. No network: Crossref is replaced by a mock transport."""
import httpx
import pytest

from run_poc import offline_transport
from scirevia_analysis.metadata import MetadataClient, check_reference
from scirevia_analysis.structure import parse_reference


@pytest.fixture
def client():
    return MetadataClient(transport=offline_transport())


def check(raw, client):
    return check_reference(parse_reference(1, raw), client)


def test_correct_reference(client):
    r = check("Klein M. et al. Scholarly context not found: One in five articles suffers from reference rot. 2014. doi:10.1371/journal.pone.0115253", client)
    assert r["flag"] is None and r["mismatches"] == []


def test_wrong_year(client):
    r = check("Brown T. Language models are few-shot learners. NeurIPS, 2021. doi:10.48550/arXiv.2005.14165", client)
    assert r["mismatches"] == [{"field": "year", "inDocument": "2021", "found": "2020"}]


def test_doi_of_another_work(client):
    r = check("Feng F. A different title about cooking. 2022. doi:10.1371/journal.pone.0115253", client)
    assert {m["field"] for m in r["mismatches"]} == {"title", "year", "authors"}


def test_found_by_title_without_doi(client):
    assert check("Lin C.-Y. ROUGE: A package for automatic evaluation of summaries. 2004.", client)["flag"] is None


@pytest.mark.parametrize("raw", ["Demo A. Invisible delays in imaginary login systems. 2023.",
                                 "Demo A. Some title. 2023. doi:10.9999/fake.1"])
def test_fabricated_reference(client, raw):
    assert check(raw, client)["flag"] == "not_found"


def test_outage_is_not_reported_as_fabricated():
    down = MetadataClient(transport=httpx.MockTransport(lambda request: httpx.Response(503)))
    assert check("Klein M. Title. 2014.", down)["flag"] == "not_checked"


def test_fields_match_the_client_mock(client):
    """Keys that src/client/js/references.js expects."""
    assert set(check("X. Y. 2020.", client)) == {
        "index", "raw", "doi", "url", "linkStatus", "httpCode", "mismatches", "flag"}
