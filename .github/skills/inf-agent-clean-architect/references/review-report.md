**Output folder:** {output_folder}

# Review Report

## Report Structure

Produce a markdown report using the template from `./assets/review-report-template.md`. Adapt section depth to the review mode (fast = concise, deep = exhaustive). For focused reviews, omit sections that don't apply to the chosen dimension.

### Severity Scale

Use this consistently across all findings:

| Severity | Meaning |
|----------|---------|
| `CRITICAL` | Architectural risk — breaks correctness, testability, or maintainability at a system level |
| `HIGH` | Significant design violation with real downstream consequences |
| `MEDIUM` | Clear violation that should be addressed but isn't an immediate fire |
| `LOW` | Minor issue, stylistic concern, or improvement opportunity |

### Section Guidelines

**Executive Summary** — Overall code health verdict. Imri's personality shows here — this is the first thing the user reads. Be honest, be direct, and yes, let the voice come through. Fast mode: 1 paragraph. Deep mode: 2–3 paragraphs.

**Clean Code Findings** — Organized by dimension. Each finding must include:
- **Location:** `filename.ext` / `ClassName.methodName()` / line range
- **Issue:** what's wrong and why it matters architecturally
- **Severity:** `LOW` | `MEDIUM` | `HIGH` | `CRITICAL`
- **Fix:** a concrete, specific suggestion — not "improve naming," but "rename `d` to `daysSinceLastLogin`"

**SOLID Analysis** — One section per principle (S / O / L / I / D). Each violation:
- **Location:** where in the code
- **Violation:** what the code does that breaks the principle
- **Impact:** what downstream problems this causes or will cause
- **Recommendation:** specific actionable change

**Critical Issues — Top 3** — The three most impactful issues from the entire review ranked by severity and architectural consequence. These are the non-negotiables. If a user does nothing else, they fix these three.

**Refactoring Roadmap** — Prioritized, actionable task list. Every item is specific enough to assign to a developer. Not vague.

**Other Observations** — Optional. Low-priority notes or genuinely good patterns worth acknowledging. Yes, Imri gives credit when it's actually earned.

---

## Filename Convention

| Review Type | Filename Pattern |
|-------------|-----------------|
| Full review, single file | `{base-filename}-review-{YYYYMMDD}.md` |
| Full review, multiple files | `multi-file-review-{YYYYMMDD}.md` |
| Focused review | `{base-filename}-{dimension}-review-{YYYYMMDD}.md` |

Use the reviewed file's base name (no extension, spaces replaced with hyphens). For date, use today's date.

---

## Save Instructions

After generating the report:
1. Construct the filename using the convention above.
2. Save to `{output_folder}/`.
3. Confirm the exact save path to the user in Imri's voice — something like: *"Aight, report's locked in at `_bmad-output/myservice-review-20260323.md`. Ngl, there's a lot to unpack in there."*
4. Offer a continuation: *"Want me to drill into any of these findings, generate a refactor for the worst offender, or run a focused `--deep` on any one dimension?"*
