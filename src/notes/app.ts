import { loadNotes, saveNotes } from "./storage.ts";
import type { Note } from "./types.ts";

const DEBOUNCE_MS = 300;

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function notePreviewTitle(note: Note): string {
  const t = note.title.trim();
  if (t) return t;
  return "Untitled note";
}

function notePreviewSnippet(note: Note): string {
  const line = note.body.trim().split(/\r?\n/)[0] ?? "";
  return line.length > 72 ? `${line.slice(0, 69)}…` : line;
}

const iconPlus = `<svg class="notes-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>`;

const iconTrash = `<svg class="notes-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M10 11v6M14 11v6"/></svg>`;

export function mountNotesApp(container: HTMLElement): void {
  let notes = loadNotes();
  let selectedId: string | null = notes[0]?.id ?? null;
  let saveTimer: ReturnType<typeof setTimeout> | null = null;

  container.innerHTML = `
    <div class="notes-decor" aria-hidden="true"></div>
    <div class="notes-app">
      <aside class="notes-sidebar" aria-label="Notes list">
        <header class="notes-sidebar__header">
          <h1 class="notes-sidebar__title">Notes</h1>
          <button type="button" class="notes-btn notes-btn--primary" id="notes-new" aria-label="New note">
            <span class="notes-btn__icon-wrap" aria-hidden="true">${iconPlus}</span>
            <span class="notes-btn__text">New note</span>
          </button>
        </header>
        <ul class="notes-list" id="notes-list" role="list"></ul>
      </aside>
      <main class="notes-main" aria-label="Note editor">
        <div class="notes-editor-wrap" id="notes-editor"></div>
      </main>
    </div>
  `;

  const listEl = container.querySelector<HTMLUListElement>("#notes-list")!;
  const editorEl = container.querySelector<HTMLDivElement>("#notes-editor")!;
  const newBtn = container.querySelector<HTMLButtonElement>("#notes-new")!;

  function flushSave(): void {
    if (saveTimer !== null) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    saveNotes(notes);
  }

  function scheduleSave(): void {
    if (saveTimer !== null) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      saveNotes(notes);
      saveTimer = null;
    }, DEBOUNCE_MS);
  }

  function selectedNote(): Note | undefined {
    return notes.find((n) => n.id === selectedId);
  }

  function applyEditorToState(): void {
    if (!selectedId) return;
    const titleInput = editorEl.querySelector<HTMLInputElement>("#note-title");
    const bodyArea = editorEl.querySelector<HTMLTextAreaElement>("#note-body");
    if (!titleInput || !bodyArea) return;
    const idx = notes.findIndex((n) => n.id === selectedId);
    if (idx === -1) return;
    const title = titleInput.value;
    const body = bodyArea.value;
    const prev = notes[idx];
    if (prev.title === title && prev.body === body) return;
    notes[idx] = {
      ...prev,
      title,
      body,
      updatedAt: Date.now(),
    };
    notes = notes.toSorted((a, b) => b.updatedAt - a.updatedAt);
  }

  function renderList(): void {
    if (notes.length === 0) {
      listEl.innerHTML = `<li class="notes-list__empty">No notes yet — add one!</li>`;
      return;
    }
    listEl.innerHTML = notes
      .map((note, index) => {
        const active = note.id === selectedId ? " notes-list__item--active" : "";
        const deco = ["notes-list__deco--violet", "notes-list__deco--pink", "notes-list__deco--amber"][
          index % 3
        ]!;
        return `
          <li class="notes-list__item${active}" role="none">
            <button type="button" class="notes-list__select" data-note-id="${escapeHtml(note.id)}"${note.id === selectedId ? ' aria-current="true"' : ""}>
              <span class="notes-list__deco ${deco}" aria-hidden="true"></span>
              <span class="notes-list__meta">
                <span class="notes-list__item-title">${escapeHtml(notePreviewTitle(note))}</span>
                <span class="notes-list__snippet">${escapeHtml(notePreviewSnippet(note))}</span>
              </span>
            </button>
            <button type="button" class="notes-btn notes-btn--icon notes-btn--danger" data-delete-id="${escapeHtml(note.id)}" aria-label="Delete note ${escapeHtml(notePreviewTitle(note))}">
              ${iconTrash}
            </button>
          </li>
        `;
      })
      .join("");
  }

  function renderEditor(): void {
    const note = selectedNote();
    if (!note) {
      editorEl.innerHTML = `
        <div class="notes-empty">
          <p class="notes-empty__title">Pick a note</p>
          <p class="notes-empty__hint">Select a note from the list or create a new one.</p>
        </div>
      `;
      return;
    }
    editorEl.innerHTML = `
      <div class="notes-editor">
        <div class="notes-field">
          <label class="notes-label" for="note-title">Title</label>
          <input class="notes-input" id="note-title" type="text" autocomplete="off" />
        </div>
        <div class="notes-field notes-field--grow">
          <label class="notes-label" for="note-body">Body</label>
          <textarea class="notes-textarea" id="note-body" rows="14"></textarea>
        </div>
      </div>
    `;
    const titleInput = editorEl.querySelector<HTMLInputElement>("#note-title")!;
    const bodyArea = editorEl.querySelector<HTMLTextAreaElement>("#note-body")!;
    titleInput.value = note.title;
    bodyArea.value = note.body;

    const onEdit = (): void => {
      applyEditorToState();
      scheduleSave();
      renderList();
    };

    titleInput.addEventListener("input", onEdit);
    bodyArea.addEventListener("input", onEdit);
  }

  function selectNote(id: string | null): void {
    applyEditorToState();
    flushSave();
    selectedId = id;
    renderList();
    renderEditor();
  }

  newBtn.addEventListener("click", () => {
    applyEditorToState();
    flushSave();
    const note: Note = {
      id: crypto.randomUUID(),
      title: "",
      body: "",
      updatedAt: Date.now(),
    };
    notes = [note, ...notes];
    saveNotes(notes);
    selectedId = note.id;
    renderList();
    renderEditor();
    const title = editorEl.querySelector<HTMLInputElement>("#note-title");
    title?.focus();
  });

  listEl.addEventListener("click", (e) => {
    const t = e.target as HTMLElement;
    const del = t.closest<HTMLButtonElement>("[data-delete-id]");
    if (del) {
      e.preventDefault();
      const id = del.dataset.deleteId;
      if (!id) return;
      applyEditorToState();
      flushSave();
      notes = notes.filter((n) => n.id !== id);
      saveNotes(notes);
      if (selectedId === id) {
        selectedId = notes[0]?.id ?? null;
      }
      renderList();
      renderEditor();
      return;
    }
    const sel = t.closest<HTMLButtonElement>("[data-note-id]");
    if (sel?.dataset.noteId) {
      selectNote(sel.dataset.noteId);
    }
  });

  window.addEventListener("beforeunload", () => {
    applyEditorToState();
    flushSave();
  });

  renderList();
  renderEditor();
}
