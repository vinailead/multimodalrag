# System Design — Indian Insurance Multimodal RAG

![Indian Insurance Multimodal RAG System Design Diagram](system-design.svg)

- **Editable Whiteboard Source:** [`system-design.excalidraw`](system-design.excalidraw) *(open at [excalidraw.com](excalidraw.com) or with the VS Code / Antigravity Excalidraw extension)*
- **Related Docs:** [`../ARCHITECTURE.md`](../ARCHITECTURE.md) · [`../SPEC.md`](../SPEC.md) · [`../PRD.md`](../PRD.md) · [`../SECURITY.md`](../SECURITY.md)

---

## Architecture Trade-Offs: Why Design X Over Design Y

| Decision Area | Chosen (X) | Rejected Alternative (Y) | Why X Works Better Here | When You'd Switch to Y |
| :--- | :--- | :--- | :--- | :--- |
| **Chunking Strategy** | Pre-chunking PyMuPDF 9-category IRDAI analyzer + Parent-Child + 1-hop `Excl01`–`Excl18` graph | Naive fixed 500-token sliding-window chunking | Fixed windows sever coverage clauses from waiting periods/exclusions, causing dangerous hallucinations; hierarchical + cross-ref assembly restores the full legal meaning. | Simple flat FAQ/blog corpora with self-contained paragraphs. |
| **Table Extraction** | 200-DPI PNG crops → Gemini 2.5 Vision (Markdown + JSON + synthetic Q&A) + raw PNG preserved | Text-only PDF extraction (`pypdf` / `pdfminer`) | Indian insurance schedules use merged headers, nested sub-limits, and footnotes that text extractors scramble; keeping the PNG enables visual audit in the UI. | Clean digital-native CSV/JSON policy APIs without scanned or merged tables. |
| **Retrieval Index** | Hybrid local Qdrant (dense) + `BM25Okapi` (sparse) fused via RRF (`k=60`) | Dense vector search alone | Exact regulatory identifiers (`UIN`, `Excl02`, clause numbers) are easily missed by pure embeddings; BM25 + RRF catches exact codes *and* semantic intent. | Massive multi-region production clusters (swap local Qdrant → managed Qdrant/pgvector). |
| **Hallucination Control** | Multi-factor confidence + **deterministic abstention `< 0.70`** | Best-effort answer on every query | Under IRDAI policyholder protection norms, guessing an unspecified benefit is unacceptable; explicit abstention keeps risk bounded and transparent. | Creative brainstorming or low-stakes summarization where abstention hurts UX. |
| **Privacy & Compliance** | Deterministic DPDP Act 2023 `PiiRedactor` + PDF magic-byte/JS/injection sanitizer + XML `<policy_evidence>` delimiters | Sending raw user queries/PDFs directly to the LLM | Masks Aadhaar, PAN, phone, email, and policy IDs *before* external API egress and treats retrieved clauses strictly as passive data. | Fully air-gapped on-prem LLM deployment (still keep sanitization for prompt injection). |
| **Cost Control** | SHA-256 content-addressable cache + dual USD/INR FinOps ledger (`$5/day` cap) + `StubGeminiClient` CI | Uncached live API calls in dev/CI | Repeated table/query requests cost `$0.00` on cache hits and CI tests run offline with zero API spend. | High-throughput ephemeral workloads where cache hit rate is near zero. |
