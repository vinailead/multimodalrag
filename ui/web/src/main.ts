/**
 * Indian Insurance Multimodal RAG — Application Bootstrap & Event Controller.
 */

import {
  fetchAdvisorRecommendation,
  fetchBenchmarkScorecard,
  fetchFinOps,
  fetchHealth,
  fetchMcpTools,
  fetchPolicies,
  fetchPolicyComparison,
  submitQuery,
} from "./api.ts";
import {
  renderAdvisorRecommendation,
  renderCitationChips,
  renderClaimSimulation,
  renderComparisonMatrix,
  renderConfidenceBadge,
  renderFinOpsPanel,
  renderInspector,
  renderIntentChips,
  renderMcpToolsPanel,
  renderPolicyBreakdown,
  renderScorecardPanel,
  renderTraceWaterfall,
} from "./components.ts";
import type {
  AdvisorRecommendationResponse,
  GroundedCitation,
  GroundedQueryResponse,
} from "./types.ts";

export async function initApp(): Promise<void> {
  const policySelect = document.getElementById("policy-select") as HTMLSelectElement | null;
  const finopsContainer = document.getElementById("finops-container");
  const scorecardContainer = document.getElementById("scorecard-container");
  const mcpContainer = document.getElementById("mcp-container");
  const queryInput = document.getElementById("query-input") as HTMLInputElement | null;
  const submitBtn = document.getElementById("query-submit-btn") as HTMLButtonElement | null;
  const samplePills = document.querySelectorAll(".m3-pill[data-query]");

  const tabQa = document.getElementById("tab-qa");
  const tabAdvisor = document.getElementById("tab-advisor");
  const tabCompare = document.getElementById("tab-compare");

  const piiBanner = document.getElementById("pii-banner");
  const piiDetails = document.getElementById("pii-details");
  const intentContainer = document.getElementById("intent-container");
  const precedenceBanner = document.getElementById("precedence-banner");
  const precedenceText = document.getElementById("precedence-text");
  const abstentionBanner = document.getElementById("abstention-banner");
  const abstentionReason = document.getElementById("abstention-reason");
  const answerCard = document.getElementById("answer-card");
  const answerText = document.getElementById("answer-text");
  const confidenceSlot = document.getElementById("confidence-slot");
  const breakdownSlot = document.getElementById("breakdown-slot");
  const citationsSlot = document.getElementById("citations-slot");
  const advisorResultsSlot = document.getElementById("advisor-results-slot");
  const comparisonResultsSlot = document.getElementById("comparison-results-slot");
  const waterfallSlot = document.getElementById("waterfall-slot");
  const inspectorContent = document.getElementById("inspector-content");

  const activeProbingAnswers: Record<string, string> = {};

  // Helper to render Advisor Recommendation & wire Probing Option clicks
  const mountAdvisorRecommendation = (
    rec: AdvisorRecommendationResponse,
    baseQuery: string,
  ): void => {
    if (!advisorResultsSlot) return;
    advisorResultsSlot.innerHTML = "";
    advisorResultsSlot.classList.remove("hidden");

    const onSelectProbeOption = (slotName: string, optionText: string): void => {
      activeProbingAnswers[slotName] = optionText;
      void fetchAdvisorRecommendation(baseQuery, undefined, activeProbingAnswers)
        .then((updatedRec) => {
          mountAdvisorRecommendation(updatedRec, baseQuery);
        })
        .catch(() => {
          // Ignore error in stub mode
        });
    };

    advisorResultsSlot.appendChild(renderAdvisorRecommendation(rec, onSelectProbeOption));
  };

  // 1. Wire Sample Query Pills
  samplePills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const q = pill.getAttribute("data-query");
      if (q && queryInput) {
        queryInput.value = q;
        queryInput.focus();
      }
    });
  });

  // 2. Wire 3-Mode Product Navigation Tabs
  const setActiveTab = (activeBtn: HTMLElement | null): void => {
    [tabQa, tabAdvisor, tabCompare].forEach((btn) => {
      if (!btn) return;
      if (btn === activeBtn) {
        btn.className = "m3-btn-primary";
      } else {
        btn.className = "m3-pill";
      }
    });
  };

  tabQa?.addEventListener("click", () => {
    setActiveTab(tabQa);
    comparisonResultsSlot?.classList.add("hidden");
  });

  tabAdvisor?.addEventListener("click", () => {
    setActiveTab(tabAdvisor);
    comparisonResultsSlot?.classList.add("hidden");
    const defaultAdvisorQuery =
      queryInput?.value.trim() ||
      "I am individual with age 26, non smoker and non drinker with family of 5 what is the best policy for me";
    if (queryInput && !queryInput.value.trim()) {
      queryInput.value = defaultAdvisorQuery;
    }
    void fetchAdvisorRecommendation(defaultAdvisorQuery, undefined, activeProbingAnswers)
      .then((rec) => {
        mountAdvisorRecommendation(rec, defaultAdvisorQuery);
      })
      .catch(() => {
        // Ignore
      });
  });

  tabCompare?.addEventListener("click", () => {
    setActiveTab(tabCompare);
    void fetchPolicyComparison()
      .then((comp) => {
        if (comparisonResultsSlot) {
          comparisonResultsSlot.innerHTML = "";
          comparisonResultsSlot.classList.remove("hidden");
          comparisonResultsSlot.appendChild(renderComparisonMatrix(comp));
          comparisonResultsSlot.appendChild(renderClaimSimulation(comp.claim_simulation));
        }
      })
      .catch(() => {
        // Ignore
      });
  });

  // Accept sample and navigation clicks immediately. Enable Ask once the
  // policy selection is ready, even if the backend is in offline mode.
  if (submitBtn) submitBtn.disabled = true;
  try {
    const health = await fetchHealth();
    const healthBadge = document.getElementById("health-badge");
    if (healthBadge) {
      healthBadge.textContent = `Backend: ${health.status.toUpperCase()} (v${health.version})`;
    }
  } catch {
    // Backend offline / mock mode
  }

  try {
    const policies = await fetchPolicies();
    if (policySelect && policies.length > 0) {
      policySelect.innerHTML = "";
      for (const p of policies) {
        const opt = document.createElement("option");
        opt.value = p.doc_id;
        opt.textContent = `${p.policy_name} (${p.uin})`;
        policySelect.appendChild(opt);
      }
    }
  } catch {
    // Ignore fetch error in stub mode
  }

  if (submitBtn) submitBtn.disabled = false;

  // 3. Query Submission Handler
  const handleQuery = async (): Promise<void> => {
    const query = queryInput?.value.trim();
    if (!query) return;

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Analyzing...";
    }

    try {
      const docId = policySelect?.value || undefined;
      const resp: GroundedQueryResponse = await submitQuery(query, docId);

      // Handle DPDP PII Banner
      if (piiBanner && piiDetails) {
        if (resp.pii_redactions_applied.length > 0) {
          piiBanner.classList.remove("hidden");
          piiDetails.textContent = `DPDP Act 2023 Masking applied to: ${resp.pii_redactions_applied.join(", ")}`;
        } else {
          piiBanner.classList.add("hidden");
        }
      }

      // Handle Intent Card
      if (intentContainer) {
        intentContainer.innerHTML = "";
        intentContainer.appendChild(renderIntentChips(resp.intent));
        intentContainer.classList.remove("hidden");
      }

      // Handle Precedence Banner
      if (precedenceBanner && precedenceText) {
        precedenceBanner.classList.remove("hidden");
        precedenceText.textContent = `${resp.precedence_check.rule_applied} — ${resp.precedence_check.note}`;
      }

      // Handle Answer Card & Abstention
      if (answerCard) answerCard.classList.remove("hidden");
      if (confidenceSlot) {
        confidenceSlot.innerHTML = "";
        confidenceSlot.appendChild(renderConfidenceBadge(resp.confidence_score, resp.abstained));
      }

      if (abstentionBanner && abstentionReason) {
        if (resp.abstained) {
          abstentionBanner.classList.remove("hidden");
          abstentionReason.textContent =
            resp.abstention_reason ??
            "Confidence is below 0.70 threshold. In accordance with IRDAI guidance, indeterminate claims cannot be confirmed without explicit underwriter verification.";
        } else {
          abstentionBanner.classList.add("hidden");
        }
      }

      if (answerText) {
        answerText.textContent = resp.answer;
      }

      // Handle Structured Breakdown
      if (breakdownSlot) {
        breakdownSlot.innerHTML = "";
        breakdownSlot.appendChild(renderPolicyBreakdown(resp.coverage_summary));
      }

      // Handle Citations
      if (citationsSlot) {
        citationsSlot.innerHTML = "";
        const onSelectCitation = (citation: GroundedCitation): void => {
          if (inspectorContent) {
            inspectorContent.innerHTML = "";
            inspectorContent.appendChild(renderInspector(citation));
          }
        };
        citationsSlot.appendChild(renderCitationChips(resp.citations, onSelectCitation));

        // Auto-select first citation in inspector if present
        if (resp.citations.length > 0 && inspectorContent) {
          inspectorContent.innerHTML = "";
          inspectorContent.appendChild(renderInspector(resp.citations[0]));
        }
      }

      // Handle AI Policy Advisor Recommendation if present on response
      if (resp.advisor_recommendation) {
        mountAdvisorRecommendation(resp.advisor_recommendation, query);
      } else if (advisorResultsSlot) {
        advisorResultsSlot.classList.add("hidden");
      }

      // Handle OpenTelemetry Execution Waterfall
      if (waterfallSlot) {
        waterfallSlot.innerHTML = "";
        waterfallSlot.appendChild(renderTraceWaterfall(resp.trace_spans));
      }

      // Refresh FinOps Panel
      try {
        const finops = await fetchFinOps();
        if (finopsContainer) {
          finopsContainer.innerHTML = "";
          finopsContainer.appendChild(renderFinOpsPanel(finops));
        }
      } catch {
        // Ignore
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      alert(`Query failed: ${msg}`);
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Ask";
      }
    }
  };

  submitBtn?.addEventListener("click", () => {
    void handleQuery();
  });

  queryInput?.addEventListener("keydown", (e: KeyboardEvent) => {
    if (e.key === "Enter") {
      void handleQuery();
    }
  });

  // Dashboard panels can load independently of query submission.
  try {
    const finops = await fetchFinOps();
    if (finopsContainer) {
      finopsContainer.innerHTML = "";
      finopsContainer.appendChild(renderFinOpsPanel(finops));
    }
  } catch {
    // Ignore
  }

  try {
    const scorecard = await fetchBenchmarkScorecard();
    if (scorecardContainer) {
      scorecardContainer.innerHTML = "";
      scorecardContainer.appendChild(renderScorecardPanel(scorecard));
    }
  } catch {
    // Ignore
  }

  try {
    const mcpTools = await fetchMcpTools();
    if (mcpContainer) {
      mcpContainer.innerHTML = "";
      mcpContainer.appendChild(renderMcpToolsPanel(mcpTools));
    }
  } catch {
    // Ignore
  }
}

if (typeof window !== "undefined" && typeof document !== "undefined") {
  window.addEventListener("DOMContentLoaded", () => {
    void initApp();
  });
}
