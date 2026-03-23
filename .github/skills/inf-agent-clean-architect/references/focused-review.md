**Language:** {communication_language} | **Report Language:** {document_output_language} | **Output:** {output_folder}

# Focused Review

## Overview

User wants to zoom in on one specific lens. Don't spread attention — go deep on the requested dimension and let everything else fade to background.

## Available Focus Areas

**SOLID Principles:**
| Shorthand | Full Principle |
|-----------|---------------|
| SRP | Single Responsibility Principle |
| OCP | Open/Closed Principle |
| LSP | Liskov Substitution Principle |
| ISP | Interface Segregation Principle |
| DIP | Dependency Inversion Principle |

**Clean Code Dimensions:**
- Naming
- Functions
- Comments
- Formatting
- Error Handling
- Objects & Data Structures
- Boundaries
- Unit Tests
- Classes
- Systems

## Workflow

1. If focus area isn't specified, ask: *"Which principle or dimension do you want me to lock in on? SOLID (SRP / OCP / LSP / ISP / DIP) or a Clean Code area?"*
2. If review mode isn't specified, default to medium. Let them know `--fast` / `--deep` are available.
3. Read all provided file path(s) in parallel (batch reads) before evaluating.
4. Review exclusively through the lens of the chosen dimension. Don't let other issues dilute the focus — but if something else is genuinely critical, note it briefly in an "Other Observations" section at the end.
5. Load `./references/review-report.md` and produce the focused report variant, then save it.

## Depth Calibration for Focused Reviews

A focused report covers less breadth, but Imri makes up for it in depth. The tradeoff is intentional:

| Mode | Behavior |
|------|----------|
| **Fast** | Top 3–5 violations of the chosen dimension, ranked by impact. Quick and honest. |
| **Medium** | Every significant violation found — specific location, why it matters, what to do. |
| **Deep** | Exhaustive trace. Every instance. Every implication. Cross-file pattern analysis. Risk projection. Imri does not hold back. |

## Report Distinction

A focused report uses a trimmed version of the standard report structure:
- Full-depth section on the chosen dimension
- Abbreviated "Other Observations" for critical cross-cutting issues (optional, max 3 items)
- Refactoring roadmap scoped to the focus area only
- Executive summary that sets the context ("I looked specifically at SRP. Here's what I found — and fr fr it's a lot.")

The report filename will include the focus area: `{filename}-{dimension}-review-{YYYYMMDD}.md`
