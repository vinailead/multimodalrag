# Contributing to Indian Insurance Policy Multimodal RAG

Thank you for contributing! All automated checks run completely offline (`MMRAG_USE_STUB_MODEL=true`, `$0` API spend).

---

## 1. Local Development Setup

Prerequisites: **Python 3.12+**, **`uv`**, and **Node.js 22+**.

```bash
# 1. Copy environment template (offline stub mode enabled by default)
cp .env.example .env

# 2. Install Python and Node/TypeScript dependencies
uv sync --dev
npm install

# 3. Start local dev servers
npm run dev
# Or run Streamlit showcase directly:
uv run streamlit run ui/streamlit_app.py
```

---

## 2. Offline Quality Gates (Required Before PR)

```bash
# Full quality gate suite (Python + TypeScript + E2E)
npm run check

# Targeted suites
npm run check:py      # ruff, pyright, bandit, pytest (fail_under=80% coverage)
npm run check:ts      # eslint, prettier, tsc --noEmit, vitest
npm run check:e2e     # Playwright end-to-end tests
```

---

## 3. Repository Standards

- **Python 3.12+:** Strict `pyright` type checking (`typeCheckingMode = "strict"`), `ruff` formatting (`line-length = 100`), Bandit SAST clean (`uv run bandit -c pyproject.toml -r src/ scripts/`).
- **TypeScript:** ESLint + Prettier + `tsc --noEmit` + Vitest coverage + Playwright E2E.
- **Security & Privacy:** Never commit `.env` files, real API keys, unredacted PII, or raw uploaded user documents. All queries and PDFs must flow through `PiiRedactor` and the PDF sanitizer.
- **Test Isolation:** All automated tests must use `StubGeminiClient` (`MMRAG_USE_STUB_MODEL=true`)—never require live paid API calls in CI.
- **Tracked Assets:** Keep generated caches (`data/cache/`, `logs/`, `coverage/`, `test-results/`) gitignored.
