// Main application controller
import { GraphRenderer } from "./graph";
import { PanelRenderer } from "./panel";
import { LightboxManager } from "./lightbox";
import { EditorManager } from "./editor";
import { WsClient } from "./ws";
import type { WorkflowGraph, ParsedDoc } from "./types";

class App {
  private graph: WorkflowGraph | null = null;
  private docs: Record<string, ParsedDoc[]> = {};
  private graphRenderer: GraphRenderer | null = null;
  private panelRenderer: PanelRenderer | null = null;
  private lightbox: LightboxManager | null = null;
  private editor: EditorManager | null = null;
  private wsClient: WsClient | null = null;
  private selectedNodeId: string | null = null;
  private visitedNodes: Set<string> = new Set();

  async init() {
    this.lightbox = new LightboxManager();
    this.panelRenderer = new PanelRenderer(
      document.getElementById("panel-content")!,
      this.lightbox,
      (nodeId: string) => this.selectNode(nodeId)
    );

    // Editor — replaces panel content; on close, re-renders current node
    this.editor = new EditorManager(
      document.getElementById("panel-content")!,
      () => {
        if (this.selectedNodeId) {
          // Reload data then re-render the node
          this.loadData().then(() => this.selectNode(this.selectedNodeId!));
        }
      }
    );

    // Wikilink navigation
    window.addEventListener("wikilink-navigate", ((e: CustomEvent) => {
      const label = e.detail.label;
      if (this.graph) {
        const node = this.graph.nodes.find(
          (n) => n.label.toLowerCase() === label.toLowerCase()
        );
        if (node) this.selectNode(node.id);
      }
    }) as EventListener);

    await this.loadData();

    if (this.graph) {
      this.graphRenderer = new GraphRenderer(
        document.getElementById("graph-svg") as unknown as SVGSVGElement,
        this.graph,
        (nodeId: string) => this.selectNode(nodeId)
      );
      this.graphRenderer.render(this.visitedNodes, this.selectedNodeId);
      this.renderPillarLegend();
      this.updateFooter();

      const version = document.getElementById("header-version");
      if (version) version.textContent = `v${this.graph.meta.version} — ${this.graph.meta.description || ""}`;
    }

    // WebSocket for live reload
    this.wsClient = new WsClient(() => this.onLiveUpdate());

    // Reset button
    document.getElementById("footer-reset")?.addEventListener("click", () => this.reset());
  }

  private async loadData() {
    try {
      const [graphRes, docsRes] = await Promise.all([
        fetch("/api/graph"),
        fetch("/api/docs"),
      ]);
      this.graph = await graphRes.json();
      this.docs = await docsRes.json();
    } catch (err) {
      console.error("Failed to load data:", err);
    }
  }

  selectNode(nodeId: string) {
    this.selectedNodeId = nodeId;
    this.visitedNodes.add(nodeId);

    if (this.graphRenderer) {
      this.graphRenderer.render(this.visitedNodes, this.selectedNodeId);
    }

    if (this.panelRenderer && this.graph) {
      const node = this.graph.nodes.find((n) => n.id === nodeId);
      const nodeDocs = this.docs[nodeId] || [];
      const pillar = node?.pillar ? this.graph.pillars[node.pillar] : null;

      // Get forward edges and loop edges from this node
      const forwardEdges = this.graph.edges
        .filter((e) => e.from === nodeId && e.type === "forward")
        .map((e) => {
          const target = this.graph!.nodes.find((n) => n.id === e.to);
          return { id: e.to, label: target?.label || e.to };
        });

      const loopEdges = this.graph.edges
        .filter((e) => e.from === nodeId && e.type === "loop")
        .map((e) => {
          const target = this.graph!.nodes.find((n) => n.id === e.to);
          return { id: e.to, label: e.label || target?.label || e.to };
        });

      this.panelRenderer.renderNode(
        node!,
        nodeDocs,
        pillar,
        forwardEdges,
        loopEdges,
        node?.pillar || undefined
      );
    }

    this.updateFooter();
  }

  private async onLiveUpdate() {
    await this.loadData();
    if (this.graph && this.graphRenderer) {
      this.graphRenderer.updateGraph(this.graph);
      this.graphRenderer.render(this.visitedNodes, this.selectedNodeId);
      this.renderPillarLegend();
    }
    if (this.selectedNodeId && this.panelRenderer && !this.editor?.isOpen()) {
      this.selectNode(this.selectedNodeId);
    }
    this.updateFooter();
    showToast("Updated");
  }

  private renderPillarLegend() {
    const legend = document.getElementById("pillar-legend");
    if (!legend || !this.graph) return;
    legend.innerHTML = "";
    for (const [_key, pillar] of Object.entries(this.graph.pillars)) {
      const span = document.createElement("span");
      span.className = "pillar-badge";
      span.style.color = pillar.color;
      span.style.borderColor = pillar.color + "44";
      span.textContent = pillar.label;
      legend.appendChild(span);
    }
  }

  private updateFooter() {
    const status = document.getElementById("footer-status");
    if (!status || !this.graph) return;
    const totalNodes = this.graph.nodes.length;
    const totalDocs = Object.values(this.docs).reduce((s, a) => s + a.length, 0);
    status.textContent = `${this.visitedNodes.size}/${totalNodes} nodes visited · ${totalDocs} docs`;
  }

  private reset() {
    this.visitedNodes.clear();
    this.selectedNodeId = null;
    if (this.graphRenderer) {
      this.graphRenderer.render(this.visitedNodes, null);
    }
    if (this.panelRenderer) {
      this.panelRenderer.renderPlaceholder();
    }
    this.updateFooter();
  }
}

function showToast(message: string) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.remove("hidden");
  setTimeout(() => toast.classList.add("hidden"), 2000);
}

// Expose showToast globally for use by other modules
(window as any).showToast = showToast;

document.addEventListener("DOMContentLoaded", () => {
  const app = new App();
  app.init();
});
