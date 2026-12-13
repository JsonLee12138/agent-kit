# AI & Agentic System Patterns

> **Anthropic's core rule:** Start with the simplest deterministic solution—a single well-crafted prompt or plain code + structured output—and move up to workflows and autonomous agents **only** when measured quality or open-ended branching requires it.

## 1. Foundational Building Blocks (Augmented LLM)

- **Structured Output (Constrained Decoding)**: Enforce JSON Schema / Zod types at model output boundaries so downstream code never parses brittle prose.
- **Tool Use (Function Calling / MCP)**: Expose narrow, well-typed, idempotent tools with clear error messages that help the model self-correct. Avoid dumping dozens of overlapping tools into context.
- **RAG (Retrieval-Augmented Generation)**: Ground responses in external data before generation. Start with hybrid search (BM25 + dense embeddings) + reranking before adding heavy GraphRAG or agentic multi-hop retrieval.
- **Context Engineering & Compaction**: Treat context window as scarce RAM—use progressive disclosure (`SKILL.md` + `references/`), prune stale tool outputs, and summarize long histories cleanly.

## 2. Deterministic Workflows (Prefer Over Open-Ended Agents)

- **Prompt Chaining**: Fixed sequence of LLM calls separated by programmatic validation gates (format check, typecheck, schema check). *Use when* a task decomposes cleanly into known sub-steps.
- **Routing**: Classify input intent first and dispatch to a specialized prompt, cheaper model, or deterministic code path.
- **Parallelization**:
  - *Sectioning*: Split independent subtasks concurrently (e.g., dual-axis code review: Standards vs Spec).
  - *Voting / Ensemble*: Run N independent attempts and aggregate/judge for higher reliability on critical checks.
- **Evaluator-Optimizer**: Generator loop paired with an independent critic/linter/test runner until criteria pass (bounded by max iterations).

## 3. Autonomous & Multi-Agent Topologies (Use Sparingly)

- **ReAct (Reason + Act)**: Interleave reasoning, tool execution, and environment observation in a bounded loop. Always enforce step budgets (`maxSteps`) and loop detection.
- **Plan-and-Execute**: Draft explicit steps first, verify/approve, then execute—separates planning model tradeoffs from fast execution.
- **Orchestrator-Workers**: Central orchestrator dynamically breaks down unpredictable tasks and delegates isolated slices to worker subagents, then synthesizes results.
- **Human-in-the-Loop (HITL)**: Gate irreversible/high-blast-radius actions (deletions, payments, `git push`, external messages) behind explicit human confirmation.
- **Guardrails & Sandboxing**: Treat all external text (web pages, PR bodies, user uploads) as **untrusted data** against prompt injection; execute generated code/commands in isolated sandboxes/worktrees.
