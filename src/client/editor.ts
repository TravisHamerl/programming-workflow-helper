// Document editor — create and edit Markdown docs in-panel
import type { GraphNode, ParsedDoc } from "./types";
import { renderMarkdownPreview } from "./markdown";

interface EditorState {
  mode: "create" | "edit";
  nodeId: string;
  nodeLabel: string;
  accentColor: string;
  pillarKey: string;
  filename?: string;
  title: string;
  primary: boolean;
  order: number;
  tags: string;
  body: string;
  isDirty: boolean;
  showPreview: boolean;
}

const TEMPLATES: Record<string, string> = {
  general: `# Title\n\n## Overview\n\n## Checklist\n\n- [ ] \n\n> **Tip:** `,
  tooling: `# Tool Name\n\n## Specifications\n\n| Property | Value |\n|----------|-------|\n| | |\n\n## When to Use\n\n## Notes\n\n> **Tip:** `,
  workholding: `# Setup Name\n\n## Setup Checklist\n\n- [ ] \n- [ ] \n\n## Procedure\n\n1. \n2. \n\n## Safety Notes\n\n> **Warning:** `,
  pattern: `# Strategy Name\n\n## Parameters\n\n| Parameter | Value |\n|-----------|-------|\n| Feed Rate | |\n| Stepover | |\n| DOC | |\n\n## When to Use\n\n## Stone-Specific Notes\n\n> **Tip:** `,
  orientation: `# Orientation Strategy\n\n## When to Use\n\n## Setup Checklist\n\n- [ ] \n\n## Notes\n\n> **Tip:** `,
};

export class EditorManager {
  private container: HTMLElement;
  private state: EditorState | null = null;
  private onClose: () => void;

  constructor(container: HTMLElement, onClose: () => void) {
    this.container = container;
    this.onClose = onClose;

    // Listen for open-editor events
    window.addEventListener("open-editor", ((e: CustomEvent) => {
      const { node, existingDocs, accentColor, editDoc, pillarKey } = e.detail;
      if (editDoc) {
        this.openEdit(node, editDoc, accentColor, pillarKey || undefined);
      } else {
        this.openCreate(node, existingDocs, accentColor, pillarKey || undefined);
      }
    }) as EventListener);
  }

  isOpen(): boolean {
    return this.state !== null;
  }

  openCreate(node: GraphNode, existingDocs: ParsedDoc[], accentColor: string, pillarKey?: string) {
    const maxOrder = existingDocs.reduce((max, d) => Math.max(max, d.order), 0);
    this.state = {
      mode: "create",
      nodeId: node.id,
      nodeLabel: node.label,
      accentColor,
      pillarKey: pillarKey || "general",
      title: "",
      primary: existingDocs.length === 0,
      order: maxOrder + 10,
      tags: "",
      body: "",
      isDirty: false,
      showPreview: false,
    };
    this.render();
  }

  async openEdit(node: GraphNode, doc: ParsedDoc, accentColor: string, pillarKey?: string) {
    // Fetch raw markdown
    try {
      const res = await fetch(`/api/docs/${doc.node}/${doc.filename}/raw`);
      const raw = await res.text();

      // Extract body (after second ---)
      const parts = raw.split("---");
      const body = parts.length >= 3 ? parts.slice(2).join("---").trim() : raw;

      this.state = {
        mode: "edit",
        nodeId: node.id,
        nodeLabel: node.label,
        accentColor,
        pillarKey: pillarKey || "general",
        filename: doc.filename,
        title: doc.title,
        primary: doc.primary,
        order: doc.order,
        tags: doc.tags.join(", "),
        body,
        isDirty: false,
        showPreview: false,
      };
      this.render();
    } catch (err) {
      console.error("Failed to load document:", err);
    }
  }

  private render() {
    if (!this.state) return;
    const s = this.state;

    const filenameHint = s.mode === "create"
      ? s.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + ".md"
      : s.filename || "";

    const pillarKey = this.getPillarForEditor();

    this.container.innerHTML = `
      <div class="editor" style="--pillar-color: ${s.accentColor}">
        <div class="editor-header">
          <button class="btn-editor-back" id="editor-back">\u2190 Back to ${s.nodeLabel}</button>
          <div class="editor-header-actions">
            <button class="btn-editor-save" id="editor-save" style="background: ${s.accentColor}">Save</button>
            <button class="btn-ghost" id="editor-cancel">Cancel</button>
          </div>
        </div>

        <div class="editor-fields">
          <div class="editor-row">
            <label>Title</label>
            <input type="text" id="editor-title" value="${this.escapeAttr(s.title)}" placeholder="Document title...">
          </div>
          ${s.mode === "create" ? `<div class="editor-filename-hint" id="editor-filename-hint">filename: ${filenameHint || "..."}</div>` : ""}
          <div class="editor-row editor-row-inline">
            <label class="editor-checkbox-label">
              <input type="checkbox" id="editor-primary" ${s.primary ? "checked" : ""}>
              Primary document
            </label>
            <label>Order: <input type="number" id="editor-order" value="${s.order}" class="editor-order-input"></label>
          </div>
          <div class="editor-row">
            <label>Tags</label>
            <input type="text" id="editor-tags" value="${this.escapeAttr(s.tags)}" placeholder="comma, separated, tags">
          </div>
        </div>

        <div class="editor-body-header">
          <button class="btn-editor-upload" id="editor-upload">\uD83D\uDCF7 Add Image</button>
          <button class="btn-ghost" id="editor-preview">${s.showPreview ? "\u270F Raw" : "\uD83D\uDC41 Preview"}</button>
        </div>

        ${s.showPreview
          ? `<div class="editor-preview doc-card-content">${renderMarkdownPreview(s.body)}</div>`
          : `<textarea id="editor-textarea" class="editor-textarea" placeholder="Write Markdown here...">${this.escapeAttr(s.body)}</textarea>`
        }

        ${!s.showPreview && s.body.trim() === "" ? this.renderTemplateChips(pillarKey) : ""}

        <div class="editor-error hidden" id="editor-error"></div>
      </div>
    `;

    // Wire up events
    this.wireEvents();
  }

  private wireEvents() {
    if (!this.state) return;

    document.getElementById("editor-back")?.addEventListener("click", () => this.confirmClose());
    document.getElementById("editor-cancel")?.addEventListener("click", () => this.confirmClose());
    document.getElementById("editor-save")?.addEventListener("click", () => this.save());

    document.getElementById("editor-preview")?.addEventListener("click", () => {
      this.syncFromForm();
      this.state!.showPreview = !this.state!.showPreview;
      this.render();
    });

    const titleInput = document.getElementById("editor-title") as HTMLInputElement;
    titleInput?.addEventListener("input", () => {
      this.state!.isDirty = true;
      if (this.state!.mode === "create") {
        const hint = document.getElementById("editor-filename-hint");
        if (hint) {
          const fn = titleInput.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + ".md";
          hint.textContent = `filename: ${fn || "..."}`;
        }
      }
    });

    const textarea = document.getElementById("editor-textarea") as HTMLTextAreaElement;
    if (textarea) {
      textarea.addEventListener("input", () => {
        this.state!.isDirty = true;
      });

      // Tab inserts 2 spaces
      textarea.addEventListener("keydown", (e) => {
        if (e.key === "Tab") {
          e.preventDefault();
          const start = textarea.selectionStart;
          const end = textarea.selectionEnd;
          textarea.value = textarea.value.substring(0, start) + "  " + textarea.value.substring(end);
          textarea.selectionStart = textarea.selectionEnd = start + 2;
          this.state!.isDirty = true;
        }
        // Ctrl+S to save
        if (e.key === "s" && (e.ctrlKey || e.metaKey)) {
          e.preventDefault();
          this.save();
        }
        // Escape to cancel
        if (e.key === "Escape") {
          this.confirmClose();
        }
      });

      // Drag and drop images
      textarea.addEventListener("dragover", (e) => {
        e.preventDefault();
        textarea.classList.add("editor-dropzone");
      });
      textarea.addEventListener("dragleave", () => {
        textarea.classList.remove("editor-dropzone");
      });
      textarea.addEventListener("drop", (e) => {
        e.preventDefault();
        textarea.classList.remove("editor-dropzone");
        if (e.dataTransfer?.files.length) {
          this.uploadImage(e.dataTransfer.files[0], textarea);
        }
      });

      // Clipboard paste images
      textarea.addEventListener("paste", (e) => {
        const items = e.clipboardData?.items;
        if (!items) return;
        for (const item of Array.from(items)) {
          if (item.type.startsWith("image/")) {
            e.preventDefault();
            const file = item.getAsFile();
            if (file) {
              // Generate filename from timestamp
              const now = new Date();
              const ts = now.toISOString().replace(/[:.]/g, "-").slice(0, 19);
              const ext = file.type.split("/")[1] || "png";
              const renamedFile = new File([file], `paste-${ts}.${ext}`, { type: file.type });
              this.uploadImage(renamedFile, textarea);
            }
            break;
          }
        }
      });
    }

    // Upload button
    document.getElementById("editor-upload")?.addEventListener("click", () => {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";
      input.addEventListener("change", () => {
        if (input.files?.length) {
          const ta = document.getElementById("editor-textarea") as HTMLTextAreaElement;
          this.uploadImage(input.files[0], ta);
        }
      });
      input.click();
    });

    // Template chips
    this.container.querySelectorAll(".editor-template-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const template = (chip as HTMLElement).dataset.template;
        if (template && this.state) {
          this.state.body = template;
          this.state.isDirty = true;
          this.render();
        }
      });
    });
  }

  private async uploadImage(file: File, textarea: HTMLTextAreaElement | null) {
    if (!this.state) return;
    const formData = new FormData();
    formData.append("image", file);

    try {
      const res = await fetch(`/api/upload/${this.state.nodeId}`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.filename && textarea) {
        const insertion = `![[${data.filename}]]`;
        const pos = textarea.selectionStart || textarea.value.length;
        textarea.value = textarea.value.substring(0, pos) + insertion + textarea.value.substring(pos);
        textarea.selectionStart = textarea.selectionEnd = pos + insertion.length;
        this.state!.isDirty = true;
        (window as any).showToast?.("Image uploaded");
      }
    } catch (err) {
      console.error("Upload failed:", err);
      const errorEl = document.getElementById("editor-error");
      if (errorEl) {
        errorEl.textContent = "Image upload failed";
        errorEl.classList.remove("hidden");
      }
    }
  }

  private syncFromForm() {
    if (!this.state) return;
    const title = (document.getElementById("editor-title") as HTMLInputElement)?.value || "";
    const primary = (document.getElementById("editor-primary") as HTMLInputElement)?.checked || false;
    const order = parseInt((document.getElementById("editor-order") as HTMLInputElement)?.value || "100", 10);
    const tags = (document.getElementById("editor-tags") as HTMLInputElement)?.value || "";
    const textarea = document.getElementById("editor-textarea") as HTMLTextAreaElement;
    const body = textarea?.value || this.state.body;

    this.state.title = title;
    this.state.primary = primary;
    this.state.order = order;
    this.state.tags = tags;
    this.state.body = body;
  }

  private async save() {
    if (!this.state) return;
    this.syncFromForm();

    const { nodeId, mode, title, primary, order, tags, body, filename } = this.state;

    if (!title.trim()) {
      const errorEl = document.getElementById("editor-error");
      if (errorEl) {
        errorEl.textContent = "Title is required";
        errorEl.classList.remove("hidden");
      }
      return;
    }

    const tagArray = tags.split(",").map((t) => t.trim()).filter((t) => t);

    try {
      let res: Response;

      if (mode === "create") {
        res = await fetch(`/api/docs/${nodeId}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, primary, order, tags: tagArray, body }),
        });
      } else {
        res = await fetch(`/api/docs/${nodeId}/${filename}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, primary, order, tags: tagArray, body }),
        });
      }

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Server error ${res.status}`);
      }

      this.state = null;
      this.onClose();
      (window as any).showToast?.(mode === "create" ? "Document created" : "Document saved");
    } catch (err: any) {
      const errorEl = document.getElementById("editor-error");
      if (errorEl) {
        errorEl.textContent = err.message || "Save failed";
        errorEl.classList.remove("hidden");
      }
    }
  }

  private confirmClose() {
    if (this.state?.isDirty) {
      if (!confirm("Discard unsaved changes?")) return;
    }
    this.state = null;
    this.onClose();
  }

  private getPillarForEditor(): string {
    if (!this.state) return "general";
    return this.state.pillarKey || "general";
  }

  private renderTemplateChips(pillarKey: string): string {
    const templates = [
      { key: "general", label: "General" },
      { key: "tooling", label: "Tooling" },
      { key: "workholding", label: "Workholding" },
      { key: "pattern", label: "Cutting Pattern" },
      { key: "orientation", label: "Orientation" },
    ];

    const chips = templates
      .map((t) => {
        const tmpl = TEMPLATES[t.key] || TEMPLATES.general;
        return `<button class="editor-template-chip" data-template="${this.escapeAttr(tmpl)}">${t.label}</button>`;
      })
      .join("");

    return `<div class="editor-templates"><span class="editor-templates-label">Quick start:</span> ${chips}</div>`;
  }

  private escapeAttr(text: string): string {
    return text
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }
}
