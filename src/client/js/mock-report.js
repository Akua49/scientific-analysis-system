// Sample report. It also shows the server team which fields the page needs.
//
// index       – number in the reference list
// raw         – the reference as written in the document
// doi, url    – null if the document does not have them
// linkStatus  – 'working' | 'broken' | 'redirected' | 'restricted' | 'timeout' | null
// httpCode    – for example 404, or null
// mismatches  – what differs from the database: field is 'title', 'authors' or 'year'
// flag        – 'not_found' if no database has this source, otherwise null
export const DEMO_REFERENCES = [
  { index: 1, raw: 'Reimers N., Gurevych I. Sentence-BERT: Sentence embeddings using Siamese BERT-networks. EMNLP-IJCNLP, 2019.', doi: '10.18653/v1/D19-1410', url: null, linkStatus: 'working', httpCode: 200, mismatches: [], flag: null },
  { index: 2, raw: 'Klein M. et al. Scholarly context not found: One in five articles suffers from reference rot. PLoS ONE, 2014.', doi: '10.1371/journal.pone.0115253', url: null, linkStatus: 'working', httpCode: 200, mismatches: [], flag: null },
  { index: 3, raw: 'Brown T. et al. Language models are few-shot learners. NeurIPS, 2021.', doi: '10.48550/arXiv.2005.14165', url: null, linkStatus: 'working', httpCode: 200, mismatches: [{ field: 'year', inDocument: '2021', found: '2020' }], flag: null },
  { index: 4, raw: 'Демонстрационный А.А. Методы анализа научных текстов // Пример журнала. – 2021. – № 3. – С. 15–22.', doi: null, url: 'https://example.com/journal/2021/3/15', linkStatus: 'broken', httpCode: 404, mismatches: [], flag: null },
  { index: 5, raw: 'Demo Author B. Scientific integrity in the age of language models. Sample Journal of AI, 2023.', doi: null, url: null, linkStatus: null, httpCode: null, mismatches: [], flag: 'not_found' },
  { index: 6, raw: 'Wadden D. et al. Fact or fiction: Verifying scientific claims. EMNLP, 2020.', doi: '10.18653/v1/2020.emnlp-main.609', url: null, linkStatus: 'working', httpCode: 200, mismatches: [], flag: null },
  { index: 7, raw: 'Demo Publisher. Guidelines for authors. 2022.', doi: null, url: 'https://example.com/authors', linkStatus: 'restricted', httpCode: 403, mismatches: [], flag: null },
  { index: 8, raw: 'GROBID documentation.', doi: null, url: 'http://grobid.readthedocs.io', linkStatus: 'redirected', httpCode: 301, mismatches: [], flag: null },
  { index: 9, raw: 'Demo University. Repository of theses.', doi: null, url: 'https://example.org/theses', linkStatus: 'timeout', httpCode: null, mismatches: [], flag: null },
  { index: 10, raw: 'Jergas H., Baethge C. Quotation accuracy in medical journal articles. PeerJ, 2015.', doi: '10.7717/peerj.1364', url: null, linkStatus: 'working', httpCode: 200, mismatches: [], flag: null },
];
