# Changelog

All notable changes to **Indian Insurance Policy Multimodal RAG** are documented here, traced directly to repository history.

---

## [Unreleased]

### Added
- Enterprise ADLC navigation and onboarding docs: [`docs/PRD.md`](docs/PRD.md), [`CONTRIBUTING.md`](CONTRIBUTING.md), `CHANGELOG.md`, and safe [`.env.example`](.env.example).

---

## [1.0.0] — V2 Product Engine & Quality Hardening

### Added
- **3-Tab Streamlit Product App & Playwright E2E** (`0b456ed`, `9b33a80`): Added advisor/comparison E2E tests, exported `list_health_policy_cards`, and added headless `AppTest` verification.
- **Material 3 Consumer UI** (`039d519`): Added AI Policy Advisor, probing cards, multi-policy comparison matrix, and claim simulator.
- **FastAPI Advisory & CLI/MCP Tools** (`64793cd`): Exposed advisory, comparison, and claim simulation endpoints alongside CLI/MCP tools.
- **Core Product Engines** (`d209f1c`, `7ca1a9e`): Provider policy catalog, actuarial premium calculator, probing recommendation engine, multi-policy comparator, and hospital bill claim simulator.
- **GitHub Packaging & CI** (`0baa0c5`): Added architecture-diagram README, MIT license, and GitHub Actions CI workflow.
- **Direct Ingestion & Security Hardening** (`1ea7328`): Direct provider health policy ingestion and Unicode PII guard.

### Fixed
- **Retrieval & Form UX** (`b71418c`): Resolved retrieval filter blindness, direct answer synthesis, and Streamlit form submit behavior.
- **Schema Properties** (`88d99ab`, `396972c`): Added `FinOpsSummary` computed metrics (`cache_hit_rate_pct`, `budget_utilized_pct`, `cache_misses`, `circuit_broken`) and `IngestedDocument` convenience properties.
