---
title: Evidence based deletion audit challenge
category: project
evidence: ai_assisted_project
updated: 2026-11-30
---

# Evidence-based deletion audit challenge

The challenge asks whether a deletion request was actually completed across several systems, using evidence captured at or before an audit time. The workflow parses heterogeneous evidence, matches identities, reconstructs state, applies policy, and produces ordered findings, remediation, and verification steps.

Deterministic code handles exact identity matching, timestamps, state reconstruction, and output ordering. Groq GPT-OSS 120B is used for language understanding and selected document/OCR interpretation, with caching to reduce repeated calls. This is an example of combining code and model judgment rather than delegating every operation to an LLM.

## Contribution attribution

The project's interview notes state that Claude Code analyzed the dataset, proposed the plan, and wrote and tested much of the implementation. Felix identifies his decisions as provider selection, model strength, a timing tie-breaker, and the treatment of late evidence. This is an AI-assisted project; it should not be presented as entirely independently authored code.

## Evaluation scope

The saved evaluation on 32 public samples reports 32/32 correct case statuses, step F1 0.992, and 29/32 exact ordered sequences. Those samples were also used to discover the rules, so they are development results rather than an untouched test set. The report also records six custom trap cases, a held-out identifier-reconstruction check, and contract validation across 518 output rows.

These results belong to this challenge dataset. They do not establish production deletion compliance or general performance across arbitrary enterprise systems. Individual identities, example contact details, and raw evidence records are omitted from the public summary.
