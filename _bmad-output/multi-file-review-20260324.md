# Code Review Report

**Reviewed by:** Imri, Senior Software Architect
**File(s):** `src/main.ts`, `src/notes/app.ts`, `src/notes/storage.ts`, `src/notes/types.ts`
**Review Mode:** Fast | Full
**Date:** 2026-03-24

---

## Executive Summary

Ngl, this is a tight little notes UI for its size — `storage.ts` and `types.ts` are honestly pretty clean, and the HTML escaping + `isNote` guard show someone was thinking about bad data. The main character problem is `mountNotesApp`: it’s doing layout, state, persistence orchestration, and all rendering in one closure-shaped God blob. That’s the kind of SRP violation that makes tests and refactors painful before the feature list even grows. Error paths on storage are “fail silent,” which is fine for a toy but risky if this graduates to real product. Overall health: **solid for a prototype**, **needs structural split** before you stack more features on it.

---

## Clean Code Findings

### Naming

- **Location:** `app.ts` / `listEl.addEventListener("click", …)` / ~190–211  
  **Issue:** `del` and `sel` as locals are shorthand for DOM roles; intent is guessable but not “obvious at a glance.”  
  **Severity:** `LOW`  
  **Fix:** e.g. `deleteBtn` / `selectBtn`, or `clickedDeleteButton` after `closest`.

- **Location:** `app.ts` / `notePreviewTitle()` / ~14–17  
  **Issue:** `t` for trimmed title is a micro-mystery in a tiny function — low impact but noise.  
  **Severity:** `LOW`  
  **Fix:** `const trimmedTitle = note.title.trim()`.

- **Location:** `storage.ts` / `isNote()` / ~7  
  **Issue:** `o` as object record is a common pattern; acceptable for a type guard, slightly cryptic.  
  **Severity:** `LOW`  
  **Fix:** `const record` or `const candidate` if you want zero abbreviations.

### Functions

- **Location:** `app.ts` / `mountNotesApp()` / ~29–221  
  **Issue:** Single exported function owns bootstrap, mutable app state, debounced save, list render, editor render, and all event wiring. Multiple abstraction levels in one place — hard to test in isolation and easy to break when extending.  
  **Severity:** `HIGH`  
  **Fix:** Extract modules or at least pure helpers: e.g. `buildListHtml(notes, selectedId)`, `buildEditorHtml(note)`, a small `NotesStore` class/object for `notes` + `selectedId` + save scheduling, and thin `attachEventHandlers(store, elements)`.

- **Location:** `app.ts` / `applyEditorToState()` / ~77–95  
  **Issue:** Mutates outer `notes`, depends on `selectedId` and `editorEl` from closure — high coupling, “where did state change?” is non-local.  
  **Severity:** `MEDIUM`  
  **Fix:** Pass explicit dependencies (`getEditorValues()` return type) or centralize mutations in one store with explicit methods.

- **Location:** `app.ts` / `onEdit` inside `renderEditor()` / ~154–158  
  **Issue:** Re-renders full list on every keystroke in title/body — works for small data, scales poorly and mixes “edit” with “list paint.”  
  **Severity:** `MEDIUM` (performance/maintainability as notes grow)  
  **Fix:** Debounce list updates, or update only the active list item’s snippet/title in the DOM.

### Comments

- **Location:** `src/` (general)  
  **Issue:** Almost no comments; mostly fine because names are decent, but persistence/versioning strategy is only implied by `STORAGE_KEY`.  
  **Severity:** `LOW`  
  **Fix:** One short file-level or constant comment on migration intent for `figma-mcp-notes-v1`.

### Formatting

- **Location:** `app.ts` (template literals)  
  **Issue:** Large inline HTML strings — readable enough, but vertical density is high.  
  **Severity:** `LOW`  
  **Fix:** Optional: template partials or a minimal tagged template helper if this grows.

### Objects & Data Structures

- **Location:** `types.ts` / `Note`  
  **Issue:** None significant — plain data type for JSON persistence is appropriate.  
  **Severity:** N/A (positive)

- **Location:** `app.ts` / mutable `let notes` + closure  
  **Issue:** State is an in-memory array with no single owner abstraction — boundary between “domain list” and “DOM view” is blurred.  
  **Severity:** `MEDIUM`  
  **Fix:** Introduce a small model layer (even a plain object with methods) so UI code asks “store” for updates instead of reaching into `notes` everywhere.

### Error Handling

- **Location:** `storage.ts` / `loadNotes()` / ~16–26  
  **Issue:** `catch` returns `[]` — corrupt JSON, parse errors, and unexpected shapes all look like “empty notebook.” Debugging user reports becomes guesswork.  
  **Severity:** `MEDIUM`  
  **Fix:** Log in dev, or surface a toast/banner once, or keep last good snapshot / backup key before overwrite.

- **Location:** `storage.ts` / `saveNotes()` / ~29–31  
  **Issue:** No handling for `QuotaExceededError` or other `setItem` failures — silent failure from the user’s POV.  
  **Severity:** `MEDIUM`  
  **Fix:** `try/catch`, return `Result` or throw to caller so UI can warn.

### Classes

- **Location:** `app.ts` (closure module pattern)  
  **Issue:** No classes — not wrong — but the implicit “class” is the giant closure, which is harder to document and test than a named type.  
  **Severity:** `LOW`  
  **Fix:** If you extract state, a `NotesApp` class or explicit module with exported `createNotesApp()` improves discoverability.

### Unit Tests

- **Location:** `src/`  
  **Issue:** No tests co-located or referenced — `isNote`, `escapeHtml`, sort order, and debounce/save behavior are all untested by default.  
  **Severity:** `HIGH` (for maintainability)  
  **Fix:** Pure functions first: unit test `isNote`, `escapeHtml`, preview helpers; then integration test storage with a `localStorage` mock.

### Boundaries

- **Location:** `storage.ts`  
  **Issue:** `localStorage` is used directly — acceptable here; no leak of third-party API into `app.ts` beyond your own `loadNotes`/`saveNotes`.  
  **Severity:** `LOW`  
  **Fix:** If you add sync or IndexedDB later, keep the same `loadNotes`/`saveNotes` surface behind an interface.

### Systems

- **Location:** `main.ts`  
  **Issue:** Construction vs. use is fine — entry only mounts when `#app` exists.  
  **Severity:** N/A (positive)

---

## SOLID Analysis

### S — Single Responsibility Principle

- **Location:** `app.ts` / `mountNotesApp()`  
  **Violation:** One function reasons about persistence timing, selection, list UI, editor UI, and global lifecycle (`beforeunload`).  
  **Impact:** Changes to layout risk breaking save behavior; hard to unit test without a browser DOM.  
  **Recommendation:** Split into render functions + event module + `createNotesModel()` (or similar) with explicit responsibilities.

### O — Open/Closed Principle

- **Location:** `app.ts`  
  **Violation:** New features (tags, search, pinned notes) imply editing the same big function and string templates.  
  **Impact:** Merge conflicts and regression risk scale with every feature.  
  **Recommendation:** Introduce small extension points: e.g. `renderListItem(note, ctx)` or a plugin-style registry if you truly need variation.

### L — Liskov Substitution Principle

- **Location:** N/A  
  **Violation:** No inheritance hierarchy in scope.  
  **Impact:** None current.  
  **Recommendation:** If you introduce subtypes of `Note`, keep persistence and UI assumptions consistent.

### I — Interface Segregation Principle

- **Location:** `types.ts` / `Note`  
  **Violation:** None — consumers need the full shape for this app.  
  **Impact:** N/A  
  **Recommendation:** If you add “list row DTO” vs “full editor model,” split types so list rendering doesn’t depend on unused fields.

### D — Dependency Inversion Principle

- **Location:** `app.ts` imports `loadNotes` / `saveNotes`  
  **Violation:** UI mount is directly bound to concrete storage functions (not injectable).  
  **Impact:** Hard to swap in memory repo for tests or API-backed storage without editing `app.ts`.  
  **Recommendation:** `mountNotesApp(container, { loadNotes, saveNotes })` or default params — trivial DI that unlocks tests.

---

## Critical Issues — Top 3

1. **`HIGH`** Monolithic `mountNotesApp` (SRP / testability)
   - **Location:** `src/notes/app.ts` / `mountNotesApp()` / ~29–221  
   - **Why it matters:** Every concern lives in one closure; regressions compound and tests need full DOM.  
   - **Fix:** Extract model/store, HTML builders, and event binding into separate modules or a thin class; keep `mountNotesApp` as wiring only.

2. **`HIGH`** No automated tests for critical logic
   - **Location:** `src/` (entire tree)  
   - **Why it matters:** `isNote`, escaping, ordering, and save debouncing are easy to break silently.  
   - **Fix:** Add Vitest/Jest; test pure helpers and storage with mocked `localStorage`.

3. **`MEDIUM`** Silent persistence failures
   - **Location:** `src/notes/storage.ts` / `loadNotes()` & `saveNotes()`  
   - **Why it matters:** Users lose data or see empty state with no explanation; quota errors go unnoticed.  
   - **Fix:** Distinguish “empty” vs “error”; handle `QuotaExceededError`; optional dev logging.

---

## Refactoring Roadmap

- [ ] Extract pure functions: `buildListItemHtml`, `buildEditorMarkup`, keep `escapeHtml`/`preview` helpers in `notes/formatting.ts` or similar.
- [ ] Introduce `NotesStore` (or `createNotesState`) owning `notes`, `selectedId`, `scheduleSave`/`flushSave`, and mutation API used by UI.
- [ ] Change `mountNotesApp` to dependency injection: pass `storage: { load, save }` for tests and future backends.
- [ ] Add unit tests for `isNote`, HTML escape, and sort behavior; one integration test for mount + user flow if feasible.
- [ ] Improve `loadNotes`/`saveNotes` error reporting without breaking the happy path (typed result or explicit error channel).

---

## Other Observations

- **Lowkey fire:** `escapeHtml` on dynamic IDs and text in list markup is the right instinct for XSS — keep that pattern when you refactor templates.  
- **`isNote` type guard** in `storage.ts` is clean validation before trusting `localStorage`.  
- **`main.ts`** is minimal and readable — good entry boundary.  
- **`toSorted`** for immutability-style updates is a nice touch vs mutating sort in place.

---

*End of report.*
