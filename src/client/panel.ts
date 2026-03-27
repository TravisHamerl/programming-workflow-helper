// Detail panel — doc cards, navigation, editor integration
import type { GraphNode, Pillar, ParsedDoc } from "./types";
import type { LightboxManager } from "./lightbox";

interface NavTarget {
  id: string;
  label: string;
}

export class PanelRenderer {
  private container: HTMLElement;
  private lightbox: LightboxManager;
  private onNavigate: (nodeId: string) => void;

  constructor(container: HTMLElement, lightbox: LightboxManager, onNavigate: (nodeId: string) => void) {
    this.container = container;
    this.lightbox = lightbox;
    this.onNavigate = onNavigate;
  }

  renderPlaceholder() {
    this.container.innerHTML = `
      <div class="panel-placeholder">
        <p>Click a node in the workflow graph to view its documentation.</p>
        <p class="muted">Navigate through the CNC programming workflow step by step.</p>
      </div>
    `;
  }

  renderNode(
    node: GraphNode,
    docs: ParsedDoc[],
    pillar: Pillar | null,
    forwardEdges: NavTarget[],
    loopEdges: NavTarget[],
    pillarKey?: string
  ) {
    const accentColor = pillar?.color || "#8888aa";
    this.container.innerHTML = "";
    this.container.style.setProperty("--pillar-color", accentColor);

    // Pillar badge
    if (pillar) {
      const badge = document.createElement("div");
      badge.className = "panel-pillar-badge";
      badge.style.color = accentColor;
      badge.style.borderColor = accentColor + "44";
      badge.textContent = pillar.label;
      this.container.appendChild(badge);
    }

    // Node title
    const title = document.createElement("h2");
    title.className = "panel-node-title";
    title.style.color = accentColor;
    title.textContent = node.label;
    this.container.appendChild(title);

    // Doc count + Add button
    const docHeader = document.createElement("div");
    docHeader.className = "panel-doc-header";
    docHeader.innerHTML = `<span class="doc-count">\uD83D\uDCC1 ${docs.length} document${docs.length !== 1 ? "s" : ""}</span>`;
    const addBtn = document.createElement("button");
    addBtn.className = "btn-add-doc";
    addBtn.style.color = accentColor;
    addBtn.style.borderColor = accentColor + "44";
    addBtn.textContent = "+ Add Document";
    addBtn.addEventListener("click", () => this.openEditor(node, docs, accentColor, undefined, pillarKey));
    docHeader.appendChild(addBtn);
    this.container.appendChild(docHeader);

    // Document cards
    for (let i = 0; i < docs.length; i++) {
      const doc = docs[i];
      const card = this.createDocCard(doc, i === 0 && doc.primary, accentColor, node, docs, pillarKey);
      this.container.appendChild(card);
    }

    // Next Steps
    if (forwardEdges.length > 0) {
      const section = document.createElement("div");
      section.className = "panel-nav-section";
      const label = document.createElement("h3");
      label.className = "panel-nav-label";
      label.textContent = "Next Steps";
      section.appendChild(label);

      for (const edge of forwardEdges) {
        const btn = document.createElement("button");
        btn.className = "btn-nav-forward";
        btn.style.borderColor = accentColor + "44";
        btn.textContent = edge.label;
        btn.addEventListener("click", () => this.onNavigate(edge.id));
        section.appendChild(btn);
      }
      this.container.appendChild(section);
    }

    // Reiterate
    if (loopEdges.length > 0) {
      const section = document.createElement("div");
      section.className = "panel-nav-section";
      const label = document.createElement("h3");
      label.className = "panel-nav-label";
      label.textContent = "Reiterate";
      section.appendChild(label);

      for (const edge of loopEdges) {
        const btn = document.createElement("button");
        btn.className = "btn-nav-loop";
        btn.textContent = `\u21A9 ${edge.label}`;
        btn.addEventListener("click", () => this.onNavigate(edge.id));
        section.appendChild(btn);
      }
      this.container.appendChild(section);
    }
  }

  private createDocCard(doc: ParsedDoc, startExpanded: boolean, accentColor: string, node: GraphNode, allDocs?: ParsedDoc[], pillarKey?: string): HTMLElement {
    const card = document.createElement("div");
    card.className = "doc-card" + (startExpanded ? " expanded" : "");

    // Header
    const header = document.createElement("div");
    header.className = "doc-card-header";

    const icon = document.createElement("span");
    icon.className = "doc-card-icon";
    if (doc.image) {
      const thumb = document.createElement("img");
      thumb.className = "doc-thumbnail";
      // Resolve image path
      thumb.src = `/assets/${doc.image}`;
      thumb.alt = doc.title;
      icon.appendChild(thumb);
    } else {
      icon.textContent = "\uD83D\uDCC4";
    }
    header.appendChild(icon);

    const titleSpan = document.createElement("span");
    titleSpan.className = "doc-card-title";
    titleSpan.textContent = doc.title;
    header.appendChild(titleSpan);

    const actions = document.createElement("span");
    actions.className = "doc-card-actions";

    const editBtn = document.createElement("button");
    editBtn.className = "btn-doc-edit";
    editBtn.textContent = "\u270F Edit";
    editBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      this.openEditor(node, allDocs || [], accentColor, doc, pillarKey);
    });
    actions.appendChild(editBtn);

    const arrow = document.createElement("span");
    arrow.className = "doc-card-arrow";
    arrow.textContent = startExpanded ? "\u25BC" : "\u25B6";
    actions.appendChild(arrow);

    header.appendChild(actions);

    // Body
    const body = document.createElement("div");
    body.className = "doc-card-body";
    body.style.borderColor = accentColor + "33";

    // Hero image from frontmatter
    if (doc.image) {
      const hero = document.createElement("img");
      hero.className = "md-image-hero";
      hero.src = `/assets/${doc.image}`;
      hero.alt = doc.title;
      hero.loading = "lazy";
      body.appendChild(hero);
    }

    const content = document.createElement("div");
    content.className = "doc-card-content";
    content.innerHTML = doc.html;
    body.appendChild(content);

    // Wire up image lightbox clicks
    this.wireImageClicks(content, doc);

    // Wire up wikilinks
    content.querySelectorAll(".wikilink").forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const target = (link as HTMLElement).dataset.target;
        if (target) {
          this.navigateByLabel(target);
        }
      });
    });

    card.appendChild(header);
    card.appendChild(body);

    // Toggle expand/collapse
    header.addEventListener("click", () => {
      const isExpanded = card.classList.toggle("expanded");
      arrow.textContent = isExpanded ? "\u25BC" : "\u25B6";
    });

    return card;
  }

  private wireImageClicks(container: HTMLElement, doc: ParsedDoc) {
    const figures = container.querySelectorAll("figure.md-image");
    const allImages: { src: string; caption: string }[] = [];

    figures.forEach((fig) => {
      const img = fig.querySelector("img") as HTMLImageElement;
      const captionEl = fig.querySelector("figcaption");
      if (img) {
        // Handle missing images
        img.addEventListener("error", () => {
          const placeholder = document.createElement("div");
          placeholder.className = "md-image-missing";
          const filename = img.src.split("/").pop() || "unknown";
          placeholder.textContent = `\uD83D\uDDBC ${filename} — image not found`;
          fig.replaceChild(placeholder, img);
        });
        allImages.push({ src: img.src, caption: captionEl?.textContent || "" });
      }
    });

    figures.forEach((fig) => {
      const img = fig.querySelector("img") as HTMLImageElement;
      const captionEl = fig.querySelector("figcaption");
      if (img) {
        fig.addEventListener("click", () => {
          this.lightbox.open(img.src, captionEl?.textContent || "", allImages);
        });
        (fig as HTMLElement).style.cursor = "pointer";
      }
    });
  }

  private navigateByLabel(label: string) {
    // This is a wikilink click handler — we need to find the node by label
    // The app.ts handles this via the onNavigate callback that expects a nodeId
    // So we do a best-effort label-to-id match
    // We'll use a data attribute or event approach
    const event = new CustomEvent("wikilink-navigate", { detail: { label } });
    window.dispatchEvent(event);
  }

  private openEditor(node: GraphNode, existingDocs: ParsedDoc[], accentColor: string, editDoc?: ParsedDoc, pillarKey?: string) {
    const event = new CustomEvent("open-editor", {
      detail: { node, existingDocs, accentColor, editDoc: editDoc || null, pillarKey: pillarKey || null }
    });
    window.dispatchEvent(event);
  }
}
