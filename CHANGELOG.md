# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.0.0] - 2026-03-23

### Added

- **Notes app (browser)** — Single-page notes experience mounted on `#app`, built with TypeScript and Vite.
- **Sidebar list** — Notes shown newest-first by `updatedAt`, with title preview (`Untitled note` when empty) and a one-line body snippet (truncated at 72 characters).
- **Note editor** — Title field and multi-line body; edits update state and refresh the list on each input.
- **Create note** — “New note” creates a note with a new UUID, focuses the title field, and persists immediately.
- **Delete note** — Per-note delete control; if the open note is removed, selection moves to the next available note or clears.
- **Selection** — Click a list row to open that note; switching notes applies pending edits and saves before changing selection.
- **Persistence** — Notes stored in `localStorage` under key `figma-mcp-notes-v1`; load validates shape and ignores invalid entries; corrupt JSON yields an empty list.
- **Save behavior** — Debounced save (300 ms) while typing; immediate save when switching notes, creating/deleting, or on `beforeunload`.
- **Security / markup** — List rendering escapes HTML in previews and IDs used in attributes to avoid injection from stored content.
- **Accessibility** — Landmark regions, labels, `aria-current` on the active note, and descriptive `aria-label` on actions.
- **Layout** — Two-column sidebar + editor on wide viewports; stacks to a single column below 900px.
- **Visual design** — SCSS with shared tokens, mixins, and patterns; card-style sidebar; decorative background layer (toned down on small screens and disabled when `prefers-reduced-motion` is set).
- **Typography** — Outfit (headings) and Plus Jakarta Sans (body) loaded from Google Fonts.
- **Tooling** — `npm run dev` (Vite dev server), `npm run build` (TypeScript check + production build), `npm run preview` (preview production build).
