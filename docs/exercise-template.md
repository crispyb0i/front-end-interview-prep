# Exercise Template (Senior Frontend Interview Dojo)

Use this template for every new exercise. Keep it *realistic* (production trade-offs), scoped to **45–90 minutes**, and testable.

---

## Title
**<Exercise title>**

## Level / Focus
- **Level**: Senior
- **Focus areas**: (e.g. React state modeling, async correctness, a11y, performance, architecture, testing)

## Interview Prompt (45–90 min)
Write the prompt exactly how an interviewer would say it.

### Requirements
- **Must-haves**
  - …
- **Constraints**
  - …
- **Edge cases**
  - …
- **Non-goals**
  - …

## High-level Design
### State shape (recommended)
Describe the state shape and why.

### Component breakdown
- `<ComponentA>`: purpose, props contract
- `<ComponentB>`: purpose, props contract

### Data flow
Explain how data moves (events → state → rendering). If async: include cancellation + stale response protection.

## Relevant Code (inline snippets)
Include the key snippets a candidate should be able to explain and modify.

- **Snippet title**: what this snippet demonstrates
  - **Language**: ts/tsx/css/etc.
  - **Explanation**: why this snippet exists + what could go wrong
  - **Code**: (paste the snippet)

## Full source (relevant files)
For mastery, include the full code for each file that materially implements the exercise (UI + state + API + utils).

- **File title**: (e.g. “Autocomplete UI — Autocomplete.tsx”)
  - **Description**: what to focus on in this file; common pitfalls
  - **Code**: (paste the entire file)

## Key Concepts & Pitfalls
### Concepts (what you should mention)
- …

### Pitfalls (what can go wrong)
- …

### Trade-offs (what you should compare)
- Option A vs Option B, and why you’d pick each

## Testing Strategy (what “good” looks like)
Even if you skip implementing tests, you must be able to explain them.

- **Unit tests**: what logic you’d isolate
- **Integration tests**: user flows (RTL)
- **A11y tests**: keyboard nav, focus behavior, aria attributes
- **Async correctness tests**: cancellation, out-of-order responses

## Answer Key / Talk Track (how to speak like a senior)
Write this like a rehearsable script.

### 1) Clarify
- Ask about dataset size, latency, accessibility requirements, error handling expectations, etc.

### 2) State model
- Describe the state machine or reducer approach and why it prevents bugs.

### 3) Correctness and performance
- Explain race conditions, cancellation, memoization, virtualization, etc.

### 4) Accessibility
- Exact ARIA roles/attributes and keyboard interactions you will support.

### 5) Testing
- What you would test first and why.

### 6) Follow-ups / hardening
- What you’d do with more time (observability, perf profiling, error boundaries, retries, caching strategy, etc.)

### Example full response (impress the interviewer)
Write a long, well-structured response that you could realistically say out loud. It should:
- Clarify requirements
- Propose a state model / architecture
- Call out correctness risks (async races, focus, etc.)
- Discuss trade-offs
- Describe a testing approach

## Scoring Rubric (how you’ll be evaluated)
- **Correctness**: ✅/❌
- **Async correctness** (if relevant): ✅/❌
- **Accessibility**: ✅/❌
- **Performance**: ✅/❌
- **Code quality / architecture**: ✅/❌
- **Testing story**: ✅/❌


