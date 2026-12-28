# Product Requirements Document (PRD) — Indian Insurance Policy Multimodal RAG

**Status:** Active (`v1.0.0`)  
**Owner:** Vinoth (`vinailead`)  
**Repository:** `github.com/vinailead/multimodalrag`  
**Last Verified Against Repo:** `2026-12-28`

> This PRD serves as the single executive entry point indexing the repository's existing ADLC documentation suite under `docs/`.

---

## 1. Problem Statement

Conventional naive RAG pipelines fail systematically on **Indian Health & General Insurance Policy Wordings and Customer Information Sheets (CIS)** regulated by **IRDAI**:
1. **Context severing across non-adjacent clauses** (coverage separated from `Excl01`–`Excl18` waiting periods and proportionate deduction provisos).
2. **Destroyed multi-header tabular schedules** when standard PDF extractors flatten merged cells and footnotes.
3. **Semantic interference** between coverage and exclusion clauses sharing identical vocabulary.
4. **Unacceptable hallucination risk** without calibrated abstention, clause citations, and visual table proof.

Full domain breakdown: [`PROBLEM_STATEMENT.md`](PROBLEM_STATEMENT.md).

---

## 2. Target Users

| Persona | Core Need | Primary Surface |
| :--- | :--- | :--- |
| **Policyholder / Applicant** | Compare plans side-by-side, simulate hospital out-of-pocket bills, and get clear policy guidance in plain English. | Material 3 Web UI (`ui/web/`), Streamlit Product App (`ui/streamlit_app.py`) |
| **Claims Adjuster / Underwriter / Advisor** | Verify exact clause coverage, waiting periods, exclusions, and visual PDF table crops with zero guesswork. | Right Visual Grounding Inspector + grounded citations |
| **AI Architect / Engineering Leader** | Inspect real multimodal RAG architecture, DPDP Act 2023 PII redaction, FinOps budget circuit breakers, SAST, and CI gates. | `docs/ARCHITECTURE.md`, `docs/SPEC.md`, `docs/SECURITY.md`, `.github/workflows/ci.yml` |

---

## 3. Product Scope (Implemented)

1. **Structure-Aware Multimodal Ingestion** — PyMuPDF layout analysis into 9 canonical IRDAI `SectionType` categories, Parent-Child chunking, cross-reference graph resolution (`Excl01`–`Excl18`), and 200-DPI PNG table crops enriched via Gemini 2.5 Vision.
2. **Hybrid Multimodal Indexing** — Local `qdrant-client` dense cosine similarity + `rank-bm25` sparse lexical search merged via Reciprocal Rank Fusion (`rrf_k = 60`).
3. **Intent-Routed Retrieval & Grounded Generation** — Pre-retrieval `SectionType` routing, CRAG decomposition (`max_crag_hops = 2`, `max_sub_queries = 3`), deterministic abstention when confidence `< 0.70` (`MMRAG_MIN_CONFIDENCE_THRESHOLD`).
4. **V2 Consumer Product Engine** — Probing `RecommendationEngine`, 10-dimension `PolicyComparator`, and `ClaimSimulator` exposed via FastAPI, CLI/MCP tools, Material 3 TS Web UI, and 3-tab Streamlit app.
5. **Security, Privacy & FinOps Governance** — DPDP Act 2023 `PiiRedactor`, PDF magic-byte/JS/injection sanitizer, XML-delimited evidence blocks, SHA-256 content-addressable cache, USD/INR FinOps budget circuit breaker (`$5.00/day` default), and hash-chained `logs/audit_trail.jsonl`.

---

## 4. Non-Goals

- **Providing licensed insurance or legal advice** — outputs are policy-grounded informational aids with calibrated abstention notices.
- **Replacing live insurer underwriting APIs** — indicative premiums and simulations model publicly structured policy catalogs.
- **Requiring paid API keys for CI or evaluation** — `StubGeminiClient` (`MMRAG_USE_STUB_MODEL=true`) drives automated unit, integration, and Playwright E2E suites at `$0` spend.

---

## 5. Non-Functional Requirements

| Category | Standard / Default | Reference |
| :--- | :--- | :--- |
| **Abstention Gate** | Deterministic abstention below `0.70` confidence | `src/insurance_mmrag/config.py`, [`SPEC.md`](SPEC.md) |
| **Privacy & Security** | DPDP Act 2023 PII masking, PDF sanitization, Bandit SAST clean | [`SECURITY.md`](SECURITY.md) |
| **Cost Governance** | Dual USD/INR tracking, `$5.00` daily budget circuit breaker, SHA-256 cache | [`COST_FINOPS.md`](COST_FINOPS.md) |
| **Code & Test Quality** | Python 3.12 strict `pyright`, `ruff`, `pytest` coverage floor `>= 80%`; TS `eslint`, `prettier`, `tsc`, `vitest`, `playwright` | [`TESTING.md`](TESTING.md), `pyproject.toml`, `package.json` |

---

## 6. ADLC Documentation Index

| Document | Purpose |
| :--- | :--- |
| [`PROBLEM_STATEMENT.md`](PROBLEM_STATEMENT.md) | Domain failure modes & solution framing |
| [`SPEC.md`](SPEC.md) | Technical schemas, enums, models & API contracts (SDD) |
| [`ARCHITECTURE.md`](ARCHITECTURE.md) | System architecture & data flow |
| [`PLAN.md`](PLAN.md) | Delivery plan & milestones |
| [`GOVERNANCE.md`](GOVERNANCE.md) | Regulatory & AI governance controls |
| [`SECURITY.md`](SECURITY.md) | Threat model, DPDP PII redaction & SAST |
| [`COST_FINOPS.md`](COST_FINOPS.md) | Caching, USD/INR telemetry & budget caps |
| [`TESTING.md`](TESTING.md) | Test strategy & offline verification |
| [`DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md) | Google Material Design 3 UI system |
| [`STATUS.md`](STATUS.md) | Current milestone status |
