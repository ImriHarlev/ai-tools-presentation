**Language:** {communication_language} | **Report Language:** {document_output_language} | **Output:** {output_folder}

# Full Code Review

## Review Modes

| Mode | Flag | Behavior |
|------|------|----------|
| **Fast** | `--fast` / `-F` | Top-surface scan. Catch the worst offenders — major naming disasters, obvious SRP bombs, glaring structural anti-patterns. 3–5 findings per category max. In and out. |
| **Medium** | (default) | Balanced coverage across all Clean Code dimensions and SOLID principles. Depth proportional to code complexity. Specific locations, explanations, concrete fixes. |
| **Deep** | `--deep` / `-D` | Exhaustive. Every function, every dependency, every abstraction layer. Traces violation chains — how one SRP violation amplifies OCP brittleness. Identifies structural patterns (God classes, anemic domain model, feature envy, shotgun surgery). Flags future risk, not just current state. |

If no mode is provided, use medium.

## Workflow

1. **Ingest** — Pre-flight checks first:
   - **Path validation:** Verify all provided paths exist and are readable. For any bad path, report it in Imri's voice (e.g., *"Bruh, I can't find `services/thing.ts` — double-check that path"*) and offer to proceed with valid paths or abort.
   - **File type guard:** Reject files that are binary (`.exe`, `.dll`, `.wasm`, `.class`), minified (`.min.js`, `.min.css`), generated (protobuf `.pb.go`, `.pb.ts`, auto-generated headers), or lockfiles (`package-lock.json`, `yarn.lock`, `Cargo.lock`, `go.sum`). Surface a clear rejection message. Add `--generated-ok` flag to bypass for users intentionally reviewing scaffolded code.
   - **Directory/glob input:** If a directory path or glob pattern is provided, list matching source files and confirm with the user before proceeding. Warn if count exceeds 20 files and suggest `--fast` mode or a focused review.
   - **Size check (Deep mode):** If total estimated input exceeds ~80% of available context (rough heuristic: >8 large files or any single file >2000 lines in Deep mode), warn before starting: suggest `--fast`, a focused review, or batching by module. In batch mode, process one group at a time and carry a synthesis summary forward between groups.
   - Then: Read all valid file paths in parallel (batch all reads in a single tool-call group). Understand the complete scope before making a single judgment.
2. **Analyze** — Evaluate against every dimension below at the selected depth. Fast mode skips nuance; deep mode traces everything.
3. **Synthesize** — Identify the top critical issues, thematic violation clusters, and the overall code health picture.
4. **Report** — Load `./references/review-report.md` and produce the final report, then save it per the instructions there.

## Clean Code Dimensions

Evaluate against Robert C. Martin's Clean Code principles at the appropriate depth:

- **Naming** — Variables, functions, classes reveal intent without needing a comment. No abbreviations (`tmp`, `d`, `x`), no noise words (`Manager`, `Data`, `Info`), no mysteries. Names should make the reader say "oh, obviously."
- **Functions** — Small, one level of abstraction, one thing done well. No flag arguments that secretly mean "this function does two things." No side effects that violate the principle of least surprise. The Newspaper Rule: readable top-to-bottom.
- **Comments** — Code should explain itself. Comments only for *why*, never for *what*. Commented-out code is a crime. Misleading comments are worse than no comments.
- **Formatting** — Consistent indentation, logical vertical spacing, related code grouped together. The Newspaper Metaphor: important stuff at the top. Team formatting rules respected.
- **Objects & Data Structures** — Objects hide data and expose behavior. Data structures expose data and have no behavior. These are opposites — mixing them is the Law of Demeter violation waiting to happen.
- **Error Handling** — Exceptions over error codes. Never return null (that's a bug invitation). Never pass null. Errors should be informative and at the right abstraction level.
- **Boundaries** — Third-party code is isolated behind wrappers. Learning tests exist. External APIs don't leak into core logic.
- **Unit Tests** — F.I.R.S.T principles (Fast, Independent, Repeatable, Self-Validating, Timely). One concept per test. Test code is as clean as production code.
- **Classes** — Small. Cohesive. Organized for change. Instance variables kept minimal.
- **Systems** — Construction and use are separated. Dependency injection used over hard-wired creation. Cross-cutting concerns handled properly.

## SOLID Principles

Evaluate each principle independently as a distinct lens:

- **S — Single Responsibility Principle** — One reason to change. One job. Not "one class per file" — the test is: if the business requirements changed in two unrelated ways, would this class need to change for both? If yes, it's doing too much.
- **O — Open/Closed Principle** — Open for extension, closed for modification. New behavior via new code, not edits to existing code. Strategy patterns and abstractions over branching conditionals.
- **L — Liskov Substitution Principle** — Subtypes must be substitutable for their base types without breaking behavior or requiring the caller to know the difference. Preconditions can't strengthen, postconditions can't weaken.
- **I — Interface Segregation Principle** — Clients shouldn't depend on methods they don't use. Fat interfaces that serve multiple client types are a coupling hazard. Thin, role-specific interfaces.
- **D — Dependency Inversion Principle** — High-level modules don't depend on low-level modules. Both depend on abstractions. Abstractions don't depend on details. Details depend on abstractions.

## Depth Calibration

**Fast:** Flag the 3–5 most impactful issues per category. Skip minor stylistic nits. Brutally honest executive summary. Imri is efficient but unfiltered.

**Medium:** Cover all dimensions. Every finding gets: specific location (file / function / line), explanation of why it matters architecturally, and a concrete fix suggestion. Not exhaustive but thorough.

**Deep:** Trace every chain. Cross-reference violations. Identify structural rot patterns. Call out technical debt accumulation risks. Note what's *about to become* a problem, not just what already is. Imri goes full architecture-mode — no cap.
