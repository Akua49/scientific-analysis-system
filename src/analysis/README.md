# Scirevia analysis service: PA2 proof of concept

Reads a DOCX, finds references and citations, compares references with Crossref records, finds the closest source fragment and labels each citation (TF-IDF baseline).

```bash
cd src/analysis
python -m venv .venv
.venv\Scripts\activate            # Windows; on Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
python -m pytest --cov=scirevia_analysis
python run_poc.py data/sample_thesis.docx                                    # offline test data
python run_poc.py data/sample_thesis.docx --live --mailto you@astanait.edu.kz  # real Crossref
python evaluate.py                                                           # synthetic pairs
```

Results are written to `out/`. To start the API, set `INTERNAL_SECRET` and `SERVER_URL`, then run `uvicorn scirevia_analysis.api:app --port 8000`.

| File | What it does |
|---|---|
| `structure.py` | Splits the document by headings; finds references and `[n]` citations |
| `metadata.py` | Asks Crossref by DOI or title; compares title, year and first author |
| `citations.py` | Cuts the source into 2-sentence fragments; picks the closest; sets label and warnings |
| `pipeline.py` | Connects the steps and builds the report |
| `api.py` | Receives a job, answers 202, sends the result to the server |

**Test data is synthetic.** Pairs, labels and source texts were drafted with AI. The labels need a review by two team members. `crossref_offline.json` was typed from our reference list; it is not a saved Crossref answer.

**Not included yet:** PDF, author-year citations, tables, a second database, embeddings and NLI, connection to the Express server.
