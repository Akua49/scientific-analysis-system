CAPSTONE PROJECT  /  PA2 REPORT

PA2: Project Plan, Requirements and Design

**Table 1. Project identification**

| Field | Value |
|---|---|
| Project | Scirevia: Development of a System for Comprehensive Analysis and Evaluation of Scientific Information Using Digital and Intelligent Technologies |
| Students | Saltanat Sergeyeva (SS), SE-2403, analysis service; Alzira Kuanyshbekova (AK), SE-2403, client; Meruert Khairgeldinova (MK), SE-2414, server |
| Supervisor | Almas Myrzakhmetov, Senior Lecturer, School of Software Engineering |
| Repository | [github.com/Akua49/scientific-analysis-system](https://github.com/Akua49/scientific-analysis-system) |
| Task board | [YouTrack, project SCI](https://sergeyevasss.youtrack.cloud/projects/SCI) |
| Prior work | Version 0.1 of the requirements, ADR-001 to ADR-005 and the first diagrams were made before this course (tag [prob-period-1](https://github.com/Akua49/scientific-analysis-system/tree/prob-period-1)). Everything marked “PA2” is new. |

Scirevia checks a thesis for wrong references, unsupported citations, a weak abstract, missed requirements and a repeated topic, and puts the results in one report. This document turns the charter into 37 requirements, an architecture and a plan for Weeks 5–10. The proof of concept covers the riskiest part, the citation check. It works from a DOCX file to a report, but simple word comparison reached a macro-F1 of only 0.34 on our synthetic test pairs. This result supports the choice of language models and changed three design decisions.

## 1. Software requirements specification

**Users.** Students and authors check their own text. Supervisors read shared reports. Norm-control staff manage templates and the topic archive. **Scope.** DOCX and text PDF in Russian, Kazakh and English. Plagiarism detection, scanned files, paid full texts and grammar are out of scope.

**Need.** In our survey (N = 26), 58% had met broken or unverifiable references, 65% spend at least 15 minutes per document on these checks, and 58% named checking whether a source supports a citation as the hardest task. The sample is small and mostly undergraduate, so staff needs still have to be confirmed in interviews.

**Priorities:** M = must, S = should, C = could, W = not in this release. TC is a test case and E is an experiment (section 6.5).

### 1.1 Functional requirements

**Table 2. Functional requirements and their tests**

| ID | Requirement | Pr. | Acceptance criterion | Owner | Test |
|---|---|---|---|---|---|
| FR-01 | The server shall accept one DOCX or text PDF of up to 20 MB and let the user choose which checks to run. | M | 10 valid files accepted; other types get 415 and larger files get 413, each with a message | MK, AK | TC-01 |
| FR-02 | The analysis service shall extract the abstract, body, in-text citations and reference list. | M | E1: reference entries F1 ≥ 0.85; abstract found in ≥ 18 of 20 documents | SS, MK | TC-02, E1 |
| FR-03 | The client shall let the user correct the abstract and reference list borders. | S | A correction is used in the next check (E2E test) | AK | TC-03 |
| FR-10 | The server shall give each URL one status: working, broken, redirected, restricted or timeout. | M | E2: accuracy ≥ 0.90 on 200 labelled links; ≤ 10 s per link | MK | TC-10, E2 |
| FR-11 | The analysis service shall resolve each DOI and compare title, first author and year with the reference. | M | E2: ≥ 0.90 correct decisions on 100 labelled references | SS | TC-11, E2 |
| FR-12 | For a reference without a resolvable DOI, the service shall search at least two scholarly databases and flag it if none has it. If a database cannot be reached, the result shall be "not checked". | M | E2b: recall ≥ 0.80 on 20 planted references; an outage never gives "not found" | SS | TC-12, E2b |
| FR-13 | The service shall list references that are never cited and citations that have no reference. | S | All 5 planted inconsistencies found | SS | TC-13 |
| FR-20 | For each citation, the service shall get the source text (open full text or abstract) or state why it is missing. | M | Every citation has a source or a reason; attempts are logged | SS | TC-20 |
| FR-21 | The service shall show the closest source fragment and one label: supported, partially supported, not supported, source unavailable or not assessed. | M | E3: macro-F1 ≥ 0.70 and ≥ TF-IDF baseline + 0.10 | SS | TC-21, E3 |
| FR-22 | The client shall show the citation and the source fragment side by side with a link to the source. | M | Every label has a fragment or a reason (UI test) | AK | TC-22 |
| FR-30 | The service shall produce a summary of the document body. | M | Summary for 20 of 20 documents, ≤ 2 min each | SS | TC-30 |
| FR-31 | The service shall rate how well the abstract covers the body and list abstract sentences the body does not support. | M | E4: Spearman ρ ≥ 0.6 with expert ratings | SS | TC-31, E4 |
| FR-40 | The user shall be able to enter requirements as free text or as structured items. | M | Requirements are saved with the check (UI test) | AK, MK | TC-40 |
| FR-41 | The service shall check measurable requirements with rules. | M | 10 rule types; no errors on the synthetic test documents | SS | TC-41 |
| FR-42 | Each verdict on a qualitative requirement shall quote the document. | S | 100% of quotes exist word for word in the document | SS | TC-42 |
| FR-43 | The user shall be able to save and reuse a requirement template. | S | A saved template is applied without re-entry | MK, AK | TC-43 |
| FR-50 | The service shall show the five most similar past topics with score and year. | M | E5: Precision@5 ≥ 0.6; MRR ≥ baseline + 0.1 | SS | TC-50, E5 |
| FR-51 | The admin shall be able to import the topic archive from CSV or XLSX. | M | 1,000 rows imported in ≤ 1 min | MK | TC-51 |
| FR-60 | The client shall show one report with a summary and a section for each selected check. | M | All selected checks are present and equal to the API data (E2E test) | AK | TC-60 |
| FR-61 | The server shall export the report to PDF. | S | The PDF opens and has the same results as the screen | MK | TC-61 |
| FR-63 | The client shall show the progress of each check. | M | Status refreshed at least every 5 s | MK, AK | TC-63 |
| FR-70 | The system shall support registration, login and three roles. | M | Access matrix test: every forbidden action returns 403 | MK | TC-70 |
| FR-71 | A student shall be able to share a report with a supervisor. | S | Only the named supervisor can open it | MK, AK | TC-71 |
| FR-72 | The user shall be able to delete a document together with its reports. | M | After deletion, no record or file remains | MK | TC-72 |
| FR-62 | The system shall keep a history of checks for each user. | C | A list of past checks opens the right report | MK, AK | TC-62 |
| FR-64 | The service shall flag passages that may be AI-generated. | W | Not planned: no reliable method found for RU/KZ texts | SS | – |
| FR-65 | The report shall give a short tip on how to fix each issue. | C | Each issue type has a tip in RU, KZ and EN | AK | TC-65 |

### 1.2 Non-functional requirements

**Table 3. Non-functional requirements**

| ID | Quality | Pr. | Acceptance criterion | Owner | Test |
|---|---|---|---|---|---|
| NFR-01 | Usability | M | SUS ≥ 70 with 5 users | AK | E7 |
| NFR-02 | Performance: 80-page thesis with ≤ 60 references | M | ≤ 5 min on the target server | MK | E6 |
| NFR-03 | Polite use of external services | M | ≤ 10 parallel requests per host; contact address in User-Agent | MK, SS | TC-103 |
| NFR-04 | Reliability | M | If one check fails, the others finish; a lost callback is retried ≤ 3 times | MK, SS | TC-104 |
| NFR-05 | Privacy | M | No document text leaves the host without consent; files deleted after 30 days | MK, SS | TC-105 |
| NFR-06 | Languages | M | Documents in RU, KZ and EN; UI in KZ, RU and EN; results reported per language | SS, AK | TC-106, E3 |
| NFR-07 | API contracts | M | Both OpenAPI files valid; contract tests pass | MK, SS | TC-107 |
| NFR-08 | Maintainability | S | ≥ 60% test coverage per component; tests run on every PR | All | TC-108 |
| NFR-09 | Security | M | bcrypt; token valid ≤ 24 h; upload type checked; internal secret; no secrets in Git | MK | TC-109 |
| NFR-10 | Data location | M | User data and documents are stored on a host in Kazakhstan | MK | TC-110 |

**Changes from version 0.1.** FR-72 (delete a document) and NFR-10 (data location) were added because of the personal data law (section 4.3). FR-12 now separates “not found” from “not checked”, so a network failure cannot look like an invented source. FR-21 has a fifth label, “not assessed”. NFR-09 sets a token lifetime. FR-64 (AI-text detection) moved out of the release.

### 1.3 Prioritized backlog

The order follows three rules: Must before Should, risky work first, and work that blocks another person before other work. SCI numbers exist in YouTrack; a letter marks a part of a larger task. PA2 numbers are new and get an SCI number when they are created there. E is the expected effort in hours (section 6.2).

**Table 4. Backlog in priority order**

| # | Task | Description | Requirement | Pr. | Owner | Sprint | E, h |
|---|---|---|---|---|---|---|---|
| 1 | SCI-18 | Server: review and merge PR #21; add token expiry, language detection and tests | FR-70, NFR-09 | M | MK | S1 | 5.3 |
| 2 | SCI-16 | Merge the PoC analysis service and review the labels | FR-02, FR-21 | M | SS | S1 | 3.2 |
| 3 | SCI-19 | Upload to structure: pass the stored document to the analysis service | FR-01, FR-02 | M | MK | S2 | 5.3 |
| 4 | SCI-20a | Link checker: status, redirects, timeout | FR-10 | M | MK | S2 | 8.3 |
| 5 | SCI-22 | Reference parsing: PDF, GOST rules, author–year citations; pilot E1 | FR-02, FR-13 | M | SS | S2 | 9.5 |
| 6 | SCI-23a | Second database (OpenAlex) for missing references | FR-12 | M | SS | S2 | 4.2 |
| 7 | SCI-26 | Client: connect login, upload and settings to the server | FR-01, FR-63 | M | AK | S2 | 6.3 |
| 8 | SCI-28a | Client: References page on real data; Overview page | FR-60 | M | AK | S2 | 8.2 |
| 9 | PA2-1 | Job queue: callback, timeout, retry | FR-63, NFR-04 | M | MK | S3 | 9.7 |
| 10 | SCI-20b | Pilot E2 on links and DOIs | FR-10, FR-11 | M | MK | S3 | 4.2 |
| 11 | SCI-24 | Citations: embeddings + NLI behind the same interface | FR-20, FR-21 | M | SS | S3 | 12.8 |
| 12 | SCI-28b | Client: Citations page | FR-22 | M | AK | S3 | 7.2 |
| 13 | SCI-27 | Client: requirements window | FR-40 | M | AK | S3 | 7.3 |
| 14 | SCI-21 | Annotate the pilot sample (two annotators) | E1–E3 | M | SS | S4 | 5.2 |
| 15 | SCI-21k | Annotate the pilot sample, second annotator | E1–E3 | M | AK | S4 | 5.2 |
| 16 | SCI-29a | Ten rule types for measurable requirements | FR-41 | M | SS | S4 | 6.3 |
| 17 | SCI-25 | Extractive summary and abstract check; pilot E4 | FR-30, FR-31 | M | SS | S4 | 9.5 |
| 18 | SCI-29b | Topic similarity; pilot E5 | FR-50 | M | SS | S4 | 5.3 |
| 19 | PA2-2 | CI for all three components; protected main branch | NFR-07, NFR-08 | S | MK | S4 | 5.2 |
| 20 | PA2-3 | Topic archive import | FR-51 | M | MK | S4 | 4.3 |
| 21 | PA2-4 | Delete document; 30-day retention | FR-72, NFR-05 | M | MK | S4 | 5.2 |
| 22 | SCI-30a | Access matrix, load test E6 | FR-70, NFR-02 | M | MK | S4 | 6.3 |
| 23 | SCI-28c | Client: Abstract, Requirements and Topic pages | FR-60 | M | AK | S4 | 12.3 |
| 24 | PA2-5 | End-to-end tests of 5 scenarios | FR-60 | M | AK | S4 | 6.3 |
| 25 | SCI-28d | Client: share and template controls | FR-43, FR-71 | S | AK | S5 | 6.3 |
| 26 | PA2-6 | Server: templates, sharing | FR-43, FR-71 | S | MK | S5 | 7.3 |
| 27 | PA2-7 | Deployment with Docker Compose, TLS, backup | NFR-10 | M | MK | S5 | 8.5 |
| 28 | PA2-8 | PDF export | FR-61 | S | MK | S5 | 5.3 |
| 29 | SCI-30b | Usability test E7 with 5 users; fixes | NFR-01 | M | AK | S5 | 9.5 |
| 30 | PA2-9 | Final evaluation run and error analysis | E1–E5 | M | SS | S5 | 9.5 |
| 31 | PA2-10 | ETR report and presentation: evaluation part | ETR | M | SS | S5 | 8.3 |
| 32 | PA2-11 | ETR report and presentation: server part | ETR | M | MK | S5 | 6.2 |
| 33 | PA2-12 | ETR report and presentation: client part | ETR | M | AK | S5 | 8.3 |

FR-03, FR-42, FR-62 and FR-65 have no task before Week 10. They stay in YouTrack for the period after the course, before the final pre-defense.

### 1.4 Requirement-to-test traceability

Each requirement leads to a component, a task and a test. “Passed” means that an automated test exists in `src/analysis/tests` and passes. “Planned” means that no test exists yet.

**Table 5. Traceability and current status**

| Requirement | Component | Task | Test | Status |
|---|---|---|---|---|
| FR-01 | DocumentService | SCI-19, SCI-26 | TC-01 | Code in PR #21; test planned |
| FR-02 | Preprocessing | SCI-16, SCI-19, SCI-22 | TC-02, E1 | DOCX part passed in PoC |
| FR-03 | Client | after Week 10 | TC-03 | Planned |
| FR-10 | LinkChecker | SCI-20a, SCI-20b | TC-10, E2 | Planned |
| FR-11 | MetadataClient | SCI-20b | TC-11, E2 | Logic passed offline |
| FR-12 | MetadataClient | SCI-23a | TC-12, E2b | One source passed offline |
| FR-13 | Preprocessing | SCI-22 | TC-13 | Passed in PoC |
| FR-20 | CitationVerifier | SCI-24 | TC-20 | Reason passed in PoC |
| FR-21 | CitationVerifier | SCI-16, SCI-24 | TC-21, E3 | Baseline built; target open |
| FR-22 | Client | SCI-28b | TC-22 | Planned |
| FR-30 | AbstractChecker | SCI-25 | TC-30 | Planned |
| FR-31 | AbstractChecker | SCI-25 | TC-31, E4 | Planned |
| FR-40 | Client, server | SCI-27 | TC-40 | Planned |
| FR-41 | RequirementChecker | SCI-29a | TC-41 | Planned |
| FR-42 | RequirementChecker | after Week 10 | TC-42 | Planned |
| FR-43 | Server, client | PA2-6, SCI-28d | TC-43 | Planned |
| FR-50 | TopicSimilarity | SCI-29b | TC-50, E5 | Planned |
| FR-51 | Server | PA2-3 | TC-51 | Planned |
| FR-60 | Client, ReportService | SCI-28a, SCI-28c, PA2-5 | TC-60 | PoC report passed; client uses mock data |
| FR-61 | ReportService | PA2-8 | TC-61 | Planned |
| FR-63 | JobOrchestrator | SCI-26, PA2-1 | TC-63 | Client code on mock data |
| FR-70 | Auth | SCI-18, SCI-30a | TC-70 | Code in PR #21; test planned |
| FR-71 | Server, client | SCI-28d, PA2-6 | TC-71 | Planned |
| FR-72 | DocumentService | PA2-4 | TC-72 | New in PA2 |
| FR-62 | Server, client | after Week 10 | TC-62 | Deferred |
| FR-64 | – | – | – | Out of this release |
| FR-65 | Client | after Week 10 | TC-65 | Deferred |
| NFR-01 | Client | SCI-30b | E7 | Planned |
| NFR-02 | All | SCI-30a | E6 | Early result: 8 s, no network, no NLI |
| NFR-03 | LinkChecker, MetadataClient | SCI-20a, SCI-23a | TC-103 | Header in PoC |
| NFR-04 | JobOrchestrator, API | PA2-1 | TC-104 | Failure path passed in PoC |
| NFR-05 | Server, deployment | PA2-4 | TC-105 | Planned |
| NFR-06 | Analysis service, client | SCI-22, SCI-24, SCI-26 | TC-106, E3 | UI has KZ/RU/EN |
| NFR-07 | API contracts | PA2-2 | TC-107 | Citation contract passed |
| NFR-08 | CI | PA2-2 | TC-108 | Analysis service 97% |
| NFR-09 | Auth, API | SCI-18 | TC-109 | Partly: token has no expiry in PR #21 |
| NFR-10 | Deployment | PA2-7 | TC-110 | New in PA2 |

## 2. Risk register

Probability (P) and impact (I) are scored from 1 to 5, and P × I gives the rank: 15 or more is high, 8 to 14 is medium. For the quantitative part we estimate a probability, the hours lost and the money spent. One hour is valued at 3,000 KZT. This rate and the money limits are our planning assumptions, not market quotes. Nobody is paid for these hours. Expected loss is probability × cost impact.

**Table 6. Risks, ranking and response**

| ID | Risk | P | I | P×I | Response | Warning sign | Owner |
|---|---|---|---|---|---|---|---|
| R2 | Citation labels stay below macro-F1 0.70 (technical) | 4 | 4 | 16 | Mitigate: test 2–3 NLI models in Sprint 3; show the fragment and ask for human review; report the result as it is | Pilot F1 < 0.60 in Week 6 | SS |
| R6 | Schedule slip: tasks SCI-19 to SCI-22 already passed their YouTrack dates (schedule) | 4 | 4 | 16 | Mitigate: new dates in YouTrack; Must items first; drop Should items by the rule in 6.4 | A sprint ends with < 80% of Must hours done | All |
| R1 | The School gives the topic archive or theses late (data) | 3 | 4 | 12 | Mitigate: ask again through the supervisor in Week 5; use public AITU records and 5 open articles for the pilot | No data by the end of Week 5 | SS |
| R3 | Open source text is missing for many references (data) | 4 | 3 | 12 | Accept: use abstracts; report "source unavailable" as a separate share | > 40% unavailable in the pilot | SS |
| R4 | Low quality on Kazakh texts (technical) | 4 | 3 | 12 | Mitigate: report per language; ask a native speaker to check labels; mark as "not assessed" if weak | Kazakh F1 is 0.15 below Russian | SS |
| R5 | Client, server and analysis service do not fit together (technical) | 3 | 4 | 12 | Mitigate: contract tests; integrate every week from Week 5 | A contract test fails for > 2 days | All |
| R11 | A student relies on a wrong label (product) | 3 | 4 | 12 | Mitigate: labels are advice; evidence and warnings always shown; no automatic decisions | A false "supported" in user tests | AK |
| F4 | Work takes longer than estimated (labour overrun) (financial) | 4 | 3 | 12 | Mitigate: compare planned and actual hours each week; use the scope-cut rule | Actual hours > 115% of plan | All |
| R8 | Thesis text or personal data leaks (legal) | 2 | 5 | 10 | Avoid: no theses in Git; host in Kazakhstan; deletion after 30 days; internal ports closed | Text found in logs, Git or network capture | MK |
| F1 | AITU gives no server, so we rent a VPS in Kazakhstan (financial) | 3 | 3 | 9 | Transfer: ask AITU IT in Week 5; otherwise rent for at most 3 months | No answer by Week 7 | MK |
| F3 | NLI is too slow on CPU, so paid GPU time is needed (financial) | 3 | 3 | 9 | Mitigate: smaller model, at most 3 fragments per citation, batches; free GPU only for public data | > 4 min per thesis in E6 | SS |
| R7 | A team member is not available for one week (schedule) | 2 | 4 | 8 | Mitigate: every PR read by a second person; short README per component | Absence announced | All |
| R9 | Sites block automatic link checks (technical) | 4 | 2 | 8 | Accept: status "restricted" instead of "broken"; retry once | 403 or 429 on > 15% of links | MK |
| R10 | A library licence does not fit (PyMuPDF is AGPL) (legal) | 3 | 2 | 6 | Avoid: use pdfplumber or pdf.js for PDF text | PyMuPDF appears in requirements.txt | SS |
| F2 | LLM API costs more than planned (financial) | 2 | 2 | 4 | Avoid: LLM off by default; hard spending limit; extractive summary instead | 80% of the limit is used | SS |

**Table 7. Cost impact and expected loss**

| ID | Probability | Hours lost | Money, KZT | Cost impact, KZT | Expected loss, KZT |
|---|---|---|---|---|---|
| F4 | 50% | 30 | 0 | 90,000 | 45,000 |
| R6 | 60% | 24 | 0 | 72,000 | 43,200 |
| R2 | 60% | 20 | 0 | 60,000 | 36,000 |
| F1 | 50% | 4 | 45,000 | 57,000 | 28,500 |
| R1 | 50% | 16 | 0 | 48,000 | 24,000 |
| R4 | 60% | 12 | 0 | 36,000 | 21,600 |
| R5 | 40% | 18 | 0 | 54,000 | 21,600 |
| F3 | 30% | 8 | 30,000 | 54,000 | 16,200 |
| R8 | 10% | 30 | 60,000 | 150,000 | 15,000 |
| R3 | 70% | 6 | 0 | 18,000 | 12,600 |
| R11 | 40% | 10 | 0 | 30,000 | 12,000 |
| R7 | 20% | 15 | 0 | 45,000 | 9,000 |
| R9 | 60% | 5 | 0 | 15,000 | 9,000 |
| F2 | 20% | 2 | 20,000 | 26,000 | 5,200 |
| R10 | 30% | 5 | 0 | 15,000 | 4,500 |
| **Total** |  | 205 | 155,000 | 770,000 | 303,400 |

**What the numbers show.** The expected loss is 303,400 KZT: 87 hours of work and 41,500 KZT in cash. The largest items are F4, R6 and R2. Most of the loss is time, not money.

**Financial risks.** F1–F4 have an expected loss of 94,900 KZT. The basic plan needs no cash because the stack is free. If F1, F2, F3 and R8 all happen, the cash need is 155,000 KZT. We therefore ask the supervisor in Week 5 to confirm a server from AITU, and we make no payment before that answer.

We review the register at the end of each sprint. The owner updates P, I and the response, and closed risks stay in the table with a date.

## 3. Architecture and design

The diagrams follow the C4 model (context, containers, components) with UML class and sequence diagrams. The sources are in `diagrams/source/pa2-*`.

### 3.1 Context and containers

![C4 level 1: system context](../../diagrams/pa2-01-context.png)

*Figure 1. C4 level 1: system context*

![C4 level 2: containers](../../diagrams/pa2-02-containers.png)

*Figure 2. C4 level 2: containers*

The server handles users, files, links and jobs, which are mostly network work. The analysis service handles text and models in Python. They share only two API files, so each part can be built and tested with a mock of the other.

### 3.2 Components of the analysis service

![C4 level 3: analysis service](../../diagrams/pa2-03-components.png)

*Figure 3. C4 level 3: analysis service*

In the PoC only the citation check is available through the API. Preprocessing and MetadataClient are called by the local pipeline and get their own endpoints in Sprint 2.

### 3.3 Data design

![UML class diagram of the MongoDB collections](../../diagrams/pa2-04-data-model.png)

*Figure 4. UML class diagram of the MongoDB collections*

Reports are nested and change when a check is added, so they are stored as documents (ADR-002). References between collections are checked in code. Indexes: `Document.userId`, `CheckJob.documentId`, a unique `Report.jobId`, and a deletion index on `Document.expiresAt`. Files and reports of an expired document are deleted by the same server job.

### 3.4 Interfaces and the main scenario

**Table 8. Main interfaces**

| Interface | Operation | Result and errors |
|---|---|---|
| Client → server | `POST /documents` | 201 with document ID; 413 too large; 415 wrong type |
| Client → server | `POST /checks` | 202 with job ID; 400 invalid request |
| Client → server | `GET /checks/{jobId}`, `/report` | 200 status or report; 404; 409 not finished |
| Server → analysis | `POST /analyze/{check}` | 202 accepted; 401 wrong secret; 422 invalid data |
| Analysis → server | `POST /internal/jobs/{jobId}/result` | 204 saved; a repeated result is ignored |
| Analysis → Crossref | `GET /works/{doi}`, `GET /works?query.bibliographic=` | Record; 404 unknown DOI; other errors give “not checked” |

![UML sequence diagram: citation check with retry](../../diagrams/pa2-05-sequence.png)

*Figure 5. UML sequence diagram: citation check with retry*

### 3.5 Deployment

![Deployment view: one host in Kazakhstan](../../diagrams/pa2-06-deployment.png)

*Figure 6. Deployment view: one host in Kazakhstan*

Only the proxy is open to the internet. External services get a DOI, a title or a URL, but not the thesis text.

### 3.6 Difference between the code and the target design

We compared this design with the code of 26 December 2026. These gaps are tasks, not finished work.

**Table 9. Known gaps**

| Current code | Target | Task |
|---|---|---|
| PR #21: the login token has no expiry | Token valid for at most 24 hours | SCI-18 |
| PR #21: document language is always “en” | Language is detected from the text | SCI-18 |
| PR #21: any e-mail can register | AITU addresses only, or a written decision to allow others | SCI-18 |
| PR #21: files are saved in a local folder; Compose uses MongoDB 8 | GridFS (ADR-002); one MongoDB version in all documents | SCI-19 |
| Client works on mock data | Requests go to the real server | SCI-26, SCI-28 |
| PoC loses a job if the service restarts | The server keeps the job state and retries | PA2-1 |

### 3.7 Architecture decision records

ADR-001 to ADR-005 were accepted or proposed before this course: Express server, MongoDB, REST with asynchronous jobs, hybrid text extraction, and embeddings with NLI. PA2 adds three new records. The full texts are in `docs/adr/`.

### ADR-006: Citation check in stages, with the right not to answer

**Status:** Proposed; model choice after E3. **Context.** A wrong “not supported” label accuses an author, and a wrong “supported” label hides an error. In the PoC, word comparison marked 5 of 11 false claims as supported, and it failed on 8 of 9 translated pairs.

**Table 10. ADR-006: alternatives**

| Option | Advantages | Disadvantages | Decision |
|---|---|---|---|
| TF-IDF only | Simple, fast, easy to explain | Does not understand opposite meaning or translation | Baseline |
| LLM API for each citation | Good with paraphrase; little code | Text leaves the host; costs money; results change between versions | Rejected |
| Embeddings find the fragment, NLI gives the label, unclear cases are not judged | Works locally; shows evidence; can compare languages | Slower on CPU; Kazakh quality unknown | **Chosen** |

**Decision.** The service finds the closest fragments, labels the pair and adds warnings. If the languages differ and the method cannot compare them, the label is “not assessed”. If there is no text, it is “source unavailable”. The interface already exists in the PoC, so SCI-24 replaces one function.

**Gains.** Fewer false accusations, and each label has evidence. **Costs.** Some citations stay for a person to check, so we report this share next to F1.

### ADR-007: Host in Kazakhstan, 30-day storage, no external text processing by default

**Status:** Proposed; needs the supervisor and AITU IT. **Context.** The system stores e-mail addresses and unpublished theses. The personal data law requires a database located in Kazakhstan (section 4.3).

**Table 11. ADR-007: alternatives**

| Option | Advantages | Disadvantages | Decision |
|---|---|---|---|
| Foreign cloud | Easy start; managed database; GPU available | Conflicts with the data location rule; theses leave the country | Rejected |
| AITU server | Free; under university control | Depends on AITU IT; probably no GPU | **Chosen, first** |
| VPS in Kazakhstan | Quick to get; full control | Costs money; we maintain it ourselves | Reserve (F1) |

**Decision.** Run all containers on one host in Kazakhstan. Close the ports of MongoDB and the analysis service. Delete documents after 30 days or when the user asks. Keep the LLM off unless the user agrees for that document.

**Gains.** The rule is met by design, and there is one place to protect. **Costs.** No managed scaling, and NLI has to fit a CPU (risk F3).

### ADR-008: The server owns the job state; callbacks can be repeated safely

**Status:** Proposed; extends ADR-003. **Context.** The PoC runs a job in the memory of the analysis service. A restart loses the job, and the user waits forever.

**Table 12. ADR-008: alternatives**

| Option | Advantages | Disadvantages | Decision |
|---|---|---|---|
| Memory of the analysis service | Nothing to build | Jobs are lost on restart | PoC only |
| Redis and a queue library (BullMQ) | Ready retries and limits | One more service; a Python worker needs extra work | Later, if load grows |
| Job state in MongoDB with timeout and retry | No new service; progress is already stored there | We write and test the retry logic | **Chosen** |

**Decision.** Each check has a status, an attempt number and a deadline in `CheckJob`. The server sends it again after the deadline, at most 3 attempts in total. A result is saved once for each job, check and attempt.

**Gains.** A restart does not lose work, and one failed check does not stop the report. **Costs.** About 10 hours of server work (PA2-1). It fits our load of about 10 parallel checks, not hundreds.

## 4. Standards and applicability

We used the standards as guidance for selected items. This is not a full audit, and we do not claim conformity. The team worked from public summaries and tables of contents, so clause numbers should be checked against the full text if AITU has access.

### 4.1 ISO/IEC/IEEE 29148:2018, requirements

**Table 13. Requirements mapped to ISO/IEC/IEEE 29148:2018**

| Guidance | How it is applied | Example |
|---|---|---|
| Unique identification | Each requirement has a stable ID | FR-01 to FR-72, NFR-01 to NFR-10 |
| Necessary | Linked to the survey, the supervisor’s task or a law | FR-10: 58% met broken references; NFR-10: law No. 94-V |
| Unambiguous, singular | One “shall” statement; status values are listed | FR-10 has five link statuses |
| Verifiable | A number or a yes/no result, plus a test | FR-21: macro-F1 ≥ 0.70 in E3 |
| Feasible | Checked with a PoC; doubtful items moved out | FR-64 is out of the release |
| Traceable | Requirement → component → task → test | Section 1.4 |
| Change control | Versions in Git; changes listed with a reason | Section 1.2, changes from version 0.1 |

### 4.2 ISO/IEC/IEEE 42010:2022, architecture description

**Table 14. Views, stakeholders and concerns**

| View | Stakeholders | Concerns | Model | Requirements |
|---|---|---|---|---|
| Context | Supervisor, School, users | What is inside the system; what data goes out | C4 level 1 | FR-12, NFR-05 |
| Containers | Developers | Division of work; interfaces | C4 level 2, OpenAPI | NFR-07 |
| Components | Analysis developer | Change of method without change of interface | C4 level 3 | FR-02, FR-21 |
| Information | Server developer, School | Structure and deletion of data | UML class | FR-72, NFR-05 |
| Behaviour | Developers, testers | Failure, retry, progress | UML sequence | FR-63, NFR-04 |
| Deployment | AITU IT, School | Location of data; open ports; speed | Deployment diagram | NFR-02, NFR-09, NFR-10 |

Decisions and their reasons are recorded in ADRs. **Consistency between views:** each container in Figure 2 appears in the deployment view; each call between our own containers in the sequence diagram is described in an OpenAPI file; each stored entity appears in the class diagram.

### 4.3 National requirements

We checked these points on 26 December 2026. The table is a student reading of public sources, not legal advice. The last column must be completed with the supervisor.

**Table 15. Requirements of the Republic of Kazakhstan**

| Document | What matters for Scirevia | Design response | Agreed with supervisor |
|---|---|---|---|
| Law No. 94-V of 21.05.2013 on personal data (edition in force since 25.08.2026) | Consent of the user; database located in Kazakhstan (Art. 12); limits on automated decisions about a person (Art. 19-1); report of a leak within one working day | Consent at registration; NFR-10; FR-72; labels are advice and a person decides; contact person for leaks | [date, note] |
| Law No. 230-VIII of 17.11.2025 on artificial intelligence (in force since 18.01.2026) | Transparent and explainable use; users are informed about AI and its limits | A note on AI in the report; evidence and score for each label; human review | [date, note] |
| Digital Code No. 255-VIII of 09.01.2026 (in force since 12.07.2026) | Control over own data; right to a review of an automated result | FR-72; “ask a person to check” in the report | [date, note] |
| Law No. 6-I of 10.06.1996 on copyright | Theses and source articles are protected works | Only short fragments are shown, with a link; open texts only; theses are not used for training | [date, note] |
| AITU rules for theses; reference style (GOST or other) | Template for the requirement check | FR-43 template after we get the official document | [document, version] |

**Two open questions for the supervisor.** Who is the owner of the personal data, AITU or the team? Does a thesis count as restricted data? The second answer can change the protection rules.

## 5. Proof of concept

### 5.1 Why this component

R2 has the highest rank among technical risks. The citation check is the main difference from existing tools, users call it the hardest task, and it depends on every earlier step: structure, reference and source text. If it fails, the rest of the system still works, but its main value is lost.

### 5.2 What was built

The code in `src/analysis` reads a DOCX, finds references and citations, compares references with Crossref records, finds the closest source fragment, gives a label and writes a report. A FastAPI endpoint accepts a citation job, answers 202 and sends the result back. This is the start of the end-to-end implementation. It uses the same field names as the References page of the client.

![PoC report for the synthetic sample with planted errors](poc-report.png)

*Figure 7. PoC report for the synthetic sample with planted errors*

The sample has five planted defects: an invented reference, a wrong year, an uncited reference, a citation without a reference and a false claim. The first four are reported directly. The false claim (“Users complained about the login delay”) gets the wrong label “partially supported”, but the negation warning sends it to a person.

### 5.3 Initial tests

**Table 16. Results of 26 December 2026 (Python 3.13)**

| Test | What is checked | Result |
|---|---|---|
| Automated tests | 29 tests: structure, metadata, citations, API, whole pipeline | 29 passed; statement coverage 97% |
| HTTP callback | Service and a test receiver as separate processes | 202, then the result arrived with the secret |
| Size | 28,085 words, 60 references, 400 citations; three runs | 8.2–8.4 s; no network, no NLI |
| OpenAPI | `openapi-analysis.yaml` version 0.2.0 | Valid |

### 5.4 Rehearsal of the evaluation

We wrote 45 short claim–source pairs in English, Russian and Kazakh to test the evaluation script. **They are synthetic, and their labels still need a review by two team members. They show how the method fails; they do not show how good Scirevia will be on real theses.** Thresholds were chosen without the source being tested (leave one source out).

**Table 17. TF-IDF baseline on synthetic pairs**

| Pairs | Number | Macro-F1, TF-IDF | Macro-F1, most frequent class | Accuracy, TF-IDF |
|---|---|---|---|---|
| All | 45 | 0.34 | 0.24 | 0.40 |
| Same language | 36 | 0.35 | 0.21 | 0.47 |
| Different languages | 9 | 0.07 | 0.31 | 0.11 |

- **The target is not reached.** 0.34 is far below 0.70. We report it as the baseline.
- **Different languages do not work.** No words are shared, so the score is close to zero. This is why the label “not assessed” was added.
- **Opposite meaning is missed.** 5 of 11 false claims were called “supported”. “Manual checking took less time” looks almost the same as the true sentence.
- **Warnings help but are not enough.** They marked 22 of 27 errors, and also 4 of 18 correct answers. One false “supported” label had no warning.

**Decision.** Continue with embeddings and NLI (ADR-006, SCI-24). In Week 6 we compare them with this baseline on the pilot sample.

### 5.5 Limits

Crossref was replaced by local test data, so the live service has not been tested yet; the command `python run_poc.py data/sample_thesis.docx --live` does this. The source texts in the sample are synthetic and are not the abstracts of the cited papers. PDF, author–year citations, tables, the second database and NLI are not in the PoC. The PoC is not connected to the Express server yet.

## 6. Project plan and evaluation protocol

### 6.1 Sprints and milestones

**Table 18. Sprint plan by course week**

| Sprint | Week | Milestone and result | Tasks |
|---|---|---|---|
| S1 | 3–4 | PA2 package; PoC merged | SS: SCI-16; MK: SCI-18 |
| S2 | 5 | MTR: real upload → structure → references on screen | SS: SCI-22, SCI-23a; AK: SCI-26, SCI-28a; MK: SCI-19, SCI-20a |
| S3 | 6 | PA3: citations with NLI, job queue, requirements window | SS: SCI-24; AK: SCI-28b, SCI-27; MK: PA2-1, SCI-20b |
| S4 | 7–8 | PA4: all five checks, tests, pilot E1–E6 | SS: SCI-21, SCI-29a, SCI-25, SCI-29b; AK: SCI-21k, SCI-28c, PA2-5; MK: PA2-2, PA2-3, PA2-4, SCI-30a |
| S5 | 9–10 | ETR: deployment, E7, final evaluation, report | SS: PA2-9, PA2-10; AK: SCI-28d, SCI-30b, PA2-12; MK: PA2-6, PA2-7, PA2-8, PA2-11 |

**Exit rule.** A task is done when its acceptance test passes in CI, another team member has approved the PR, and the documents are updated. A sprint is done when all its Must tasks are done and the result was shown on the main branch.

**Change of dates.** YouTrack still has the dates of the diploma plan. SCI-19 to SCI-22 are past their dates (1–20 December 2026), and SCI-23 to SCI-30 are planned until April 2027, after this course. For the course we build a smaller version of each check by Week 10. The full control sample and tuning continue until the diploma milestones M5 (March 2027) and M6 (15 April 2027).

### 6.2 Effort estimate

Each task has three estimates in hours: optimistic (O), likely (L) and pessimistic (P). Expected effort is E = (O + 4L + P) / 6. All estimates are in `docs/pa2/backlog.csv`.

**Capacity.** We assume 18 hours a week per person and use 85% of it, because meetings and other courses take time. This gives 15.3 hours a week per person. Each student has to confirm this number.

**Table 19. Planned hours and capacity**

| Sprint | SS | AK | MK | Capacity per person | Highest load |
|---|---|---|---|---|---|
| S2, week 5 | 13.7 | 14.5 | 13.7 | 15.3 | 95% |
| S3, week 6 | 12.8 | 14.5 | 13.8 | 15.3 | 95% |
| S4, week 7–8 | 26.3 | 23.8 | 21.0 | 30.6 | 86% |
| S5, week 9–10 | 17.8 | 24.2 | 27.3 | 30.6 | 89% |
| **Total** | 70.7 | 77.0 | 75.8 | 91.8 | 84% |

Weeks 5–10 need 224 hours, and the team has 275. The reserve is 52 hours. The standard deviation of the estimate is about 7 hours if tasks are independent, but tasks of one team usually slip together, so the real spread is larger. At 3,000 KZT per hour the work is worth 670,500 KZT.

### 6.3 Is the plan feasible?

The reserve of 52 hours is smaller than the expected risk loss of 87 hours. Two facts reduce the gap. R6 and F4 describe partly the same delay, so counting it once gives about 73 hours. Should tasks take 24 hours and can be dropped, which raises the reserve to 76 hours. The plan is feasible, but only with the rule below and with almost no space for new features.

### 6.4 Scope-cut rule

If less than 80% of the Must hours of a sprint are done at its end, we remove tasks in this order: PDF export, templates and sharing, topic archive import from XLSX (CSV stays), abstract page charts. We do not remove references, citations, tests or deletion of data. The team decides together and informs the supervisor.

**Responsibilities.** SS: analysis service, E1, E3–E5. AK: client, E7, second annotator. MK: server, deployment, CI, E2, E6. Each PR is reviewed by another member. The supervisor approves scope changes and solves disagreements between annotators.

### 6.5 Evaluation protocol

Data, baselines, metrics and rules are fixed here before the experiments. A later change needs a dated entry in this section with a reason.

**Table 20. Experiments**

| Exp. | Data | Baseline | Metric and target |
|---|---|---|---|
| E1 structure | 20 theses with marked references and abstracts | Rules only; GROBID only | F1 ≥ 0.85; abstract in ≥ 18 of 20 |
| E2 links, DOI | 200 links, 100 references | HTTP code only | Accuracy ≥ 0.90 and above baseline |
| E2b invented references | 20 planted, 80 real | None | Recall ≥ 0.80; precision reported |
| E3 citations | 150 pairs with three labels | TF-IDF; most frequent class | Macro-F1 ≥ 0.70 and ≥ TF-IDF + 0.10 |
| E4 abstract | 20 theses, two expert ratings 1–5 | ROUGE-L | Spearman ρ ≥ 0.6 and above baseline |
| E5 topics | 30 queries with known similar topics | Jaccard on keywords | P@5 ≥ 0.6; MRR ≥ baseline + 0.1 |
| E6 time | 20 documents, server data recorded | None | ≤ 5 min for each document |
| E7 use | 5 users, same thesis by hand and with Scirevia | Manual check | SUS ≥ 70; ≥ 40% less time |

- **Pilot in this course:** 5 documents, 60 citation pairs, 60 links and 30 references. A pilot shows a trend. We do not say that a target is reached before the full sample is done.
- **Split:** pairs are divided by source, one third for tuning and two thirds for the test. The test part is used once for the final model.
- **Labels:** two annotators work separately with written rules. We report Cohen’s κ. If κ < 0.60, we improve the rules and label again.
- **Label meaning.** Supported: the fragment states the whole claim. Partially supported: it states a part or a weaker claim. Not supported: it contradicts or does not contain the claim.
- **Reporting:** 95% confidence intervals by bootstrap over sources; results for RU, KZ and EN separately; confusion matrix. “Source unavailable” and “not assessed” are reported as a share and are not counted as correct.
- **Repeatability:** random seed 42; model name and version, date of API data and hardware are saved with the results.
- **Ethics:** theses only with permission and without names; users of E7 agree in writing; no theses in Git.
- **Negative results:** if a method does not beat its baseline, we report it and keep the simpler method or show the check as experimental.

## 7. AI use, sources and licences

### 7.1 AI Use Statement

**Table 21. Use of AI tools**

| Tool | Purpose | Work affected |
|---|---|---|
| Claude (Anthropic) | Drafting from the team’s repository and PA1; estimates and risk values as a first proposal | This report, backlog, risk register, ADR-006 to ADR-008 |
| Claude (Anthropic) | Writing code, tests, synthetic pairs and draft labels; running the tests | `src/analysis` |
| Claude (Anthropic) | Drawing from text descriptions; editing the API file | `diagrams/pa2-*`, `openapi-analysis.yaml` 0.2.0 |
| Claude (Anthropic) | Writing client code and design | `src/client` (PR #22, PR #23) |
| [tool or “none”, to be completed by MK] | [purpose] | Server code (PR #21) |

Survey answers are real and were not generated. The team is responsible for all content. **[Before submission, each member confirms here what she reviewed, changed and can explain.]** Key prompts are in `docs/ai-log.md`.

### 7.2 Libraries and data

**Table 22. External components used in PA2**

| Component | Use | Licence |
|---|---|---|
| python-docx, FastAPI, pytest | DOCX reading, API, tests | MIT |
| scikit-learn, httpx, uvicorn | TF-IDF and metrics, HTTP client, web server | BSD-3-Clause |
| Express, Mongoose, multer, bcryptjs | Server (PR #21) | MIT; bcryptjs BSD-3-Clause |
| Inter font | Client | SIL OFL 1.1 |
| MongoDB Community Server | Database | SSPL |
| PlantUML, Graphviz | Diagrams; not part of the product | GPL; EPL |
| Crossref REST API | Reference records; not called live yet | Open metadata |
| Synthetic pairs and sample | Made for this project | Own work |

### 7.3 Individual contribution

**Table 23. Evidence of contribution**

| Student | Evidence for PA2 |
|---|---|
| Saltanat Sergeyeva | [Links to her PRs for `src/analysis`, SRS and risk register] |
| Alzira Kuanyshbekova | [PR #22: upload, settings and login pages](https://github.com/Akua49/scientific-analysis-system/pull/22); [PR #23: References page](https://github.com/Akua49/scientific-analysis-system/pull/23) |
| Meruert Khairgeldinova | [PR #21: server base, login, document upload](https://github.com/Akua49/scientific-analysis-system/pull/21), open on 26.12.2026 |

## References

ISO/IEC/IEEE 29148:2018. Systems and software engineering — Life cycle processes — Requirements engineering.

ISO/IEC/IEEE 42010:2022. Software, systems and enterprise — Architecture description. [iso.org/standard/74393](https://www.iso.org/standard/74393.html)

Republic of Kazakhstan. Law No. 94-V “On personal data and their protection”, 21.05.2013. [prg.kz](https://prg.kz/m/amp/document/31396226/1/60000)

UPPERSETUP. Personal data and localisation in Kazakhstan in 2026 (in Russian; secondary source for Art. 12, 19-1 and the leak report). [uppersetup.com](https://uppersetup.com/ru/blog/personal-data-and-localisation-in-kazakhstan-in-2026-law-no)

Republic of Kazakhstan. Law No. 230-VIII “On artificial intelligence”, 17.11.2025. [gov.kz](https://www.gov.kz/memleket/entities/maidd/press/news/details/1143060?lang=ru)

Republic of Kazakhstan. Digital Code No. 255-VIII, 09.01.2026. [prg.kz](https://prg.kz/m/amp/document/38546537)

Republic of Kazakhstan. Law No. 6-I “On copyright and related rights”, 10.06.1996.

Brown, S. The C4 model for visualising software architecture. [c4model.com](https://c4model.com)

Klein, M., et al. (2014). Scholarly context not found: One in five articles suffers from reference rot. PLoS ONE, 9(12), e115253. [doi:10.1371/journal.pone.0115253](https://doi.org/10.1371/journal.pone.0115253)

Jergas, H., & Baethge, C. (2015). Quotation accuracy in medical journal articles. PeerJ, 3, e1364. [doi:10.7717/peerj.1364](https://doi.org/10.7717/peerj.1364)

Wadden, D., et al. (2020). Fact or fiction: Verifying scientific claims. EMNLP 2020, 7534–7550. [doi:10.18653/v1/2020.emnlp-main.609](https://doi.org/10.18653/v1/2020.emnlp-main.609)

Feng, F., et al. (2022). Language-agnostic BERT sentence embedding. ACL 2022, 878–891. [doi:10.18653/v1/2022.acl-long.62](https://doi.org/10.18653/v1/2022.acl-long.62)
