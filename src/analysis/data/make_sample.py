"""Builds sample_thesis.docx (synthetic) with planted defects, and the source texts for it."""
import json
from pathlib import Path

from docx import Document

HERE = Path(__file__).parent
d = Document()
d.add_heading("Checking References in Student Theses", 0)
d.add_heading("Abstract", 1)
d.add_paragraph("This synthetic document tests the Scirevia proof of concept. It contains planted defects.")
d.add_heading("1. Introduction", 1)
d.add_paragraph("After five years, 31% of the web links in student theses no longer opened [1]. "
                "The encoder maps translations to nearby vectors [2, p. 4]. "
                "Users complained about the login delay [3]. "
                "Language models can solve tasks from a few examples [4].")
d.add_heading("2. Методы", 1)
d.add_paragraph("Обе группы рецензентов нашли примерно одинаковое число ошибок [1]. "
                "This statement points to a missing entry [9].")
d.add_heading("References", 1)
for r in [
    "[1] Klein M. et al. Scholarly context not found: One in five articles suffers from reference rot. PLoS ONE, 2014. doi:10.1371/journal.pone.0115253",
    "[2] Feng F., Yang Y., Cer D., Arivazhagan N., Wang W. Language-agnostic BERT sentence embedding. ACL, 2022. https://doi.org/10.18653/v1/2022.acl-long.62",
    "[3] Demo Author B. Invisible delays in imaginary login systems. Journal of Planted Errors, 2023.",
    "[4] Brown T. et al. Language models are few-shot learners. NeurIPS, 2021. doi:10.48550/arXiv.2005.14165",
    "[5] Lin C.-Y. ROUGE: A package for automatic evaluation of summaries // Text Summarization Branches Out. – 2004. – P. 74–81.",
]:
    d.add_paragraph(r)
d.save(HERE / "sample_thesis.docx")
pairs = json.loads((HERE / "pairs.json").read_text("utf-8"))
text = {p["source"]: p["sourceText"] for p in pairs}
# Synthetic texts stand in for the sources; they are not the abstracts of the cited papers.
(HERE / "sample_sources.json").write_text(json.dumps({"1": text[1], "2": text[2], "3": text[5]}, indent=1), "utf-8")
# Offline stand-in for Crossref: same JSON shape, values typed from the team's reference list.
works = [("10.1371/journal.pone.0115253", "Scholarly Context Not Found: One in Five Articles Suffers from Reference Rot", "Klein", 2014),
         ("10.18653/v1/2022.acl-long.62", "Language-agnostic BERT Sentence Embedding", "Feng", 2022),
         ("10.48550/arxiv.2005.14165", "Language Models are Few-Shot Learners", "Brown", 2020),
         ("", "ROUGE: A Package for Automatic Evaluation of Summaries", "Lin", 2004)]
(HERE / "crossref_offline.json").write_text(json.dumps(
    [{"DOI": a, "title": [t], "author": [{"family": f}], "issued": {"date-parts": [[y]]}} for a, t, f, y in works],
    indent=1), "utf-8")
