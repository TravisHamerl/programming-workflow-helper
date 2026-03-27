// SVG graph renderer with pan/zoom
import type { WorkflowGraph, GraphNode, GraphEdge, Pillar } from "./types";

const NODE_WIDTH = 140;
const NODE_HEIGHT = 44;
const H_SPACING = 162; // center-to-center horizontal
const V_SPACING = 88;  // between layers
const PADDING = 80;

interface NodePosition {
  id: string;
  x: number;
  y: number;
  node: GraphNode;
}

export class GraphRenderer {
  private svg: SVGSVGElement;
  private graph: WorkflowGraph;
  private onNodeClick: (nodeId: string) => void;
  private positions: Map<string, NodePosition> = new Map();
  private panX = 0;
  private panY = 0;
  private scale = 1;
  private isPanning = false;
  private panStartX = 0;
  private panStartY = 0;
  private viewGroup: SVGGElement | null = null;

  constructor(svg: SVGSVGElement, graph: WorkflowGraph, onNodeClick: (nodeId: string) => void) {
    this.svg = svg;
    this.graph = graph;
    this.onNodeClick = onNodeClick;
    this.computeLayout();
    this.setupInteraction();
  }

  updateGraph(graph: WorkflowGraph) {
    this.graph = graph;
    this.computeLayout();
  }

  private computeLayout() {
    this.positions.clear();

    for (let layerIdx = 0; layerIdx < this.graph.layers.length; layerIdx++) {
      const layer = this.graph.layers[layerIdx];
      const layerWidth = (layer.length - 1) * H_SPACING;
      const startX = -layerWidth / 2;

      for (let nodeIdx = 0; nodeIdx < layer.length; nodeIdx++) {
        const nodeId = layer[nodeIdx];
        const graphNode = this.graph.nodes.find((n) => n.id === nodeId);
        if (!graphNode) continue;

        this.positions.set(nodeId, {
          id: nodeId,
          x: startX + nodeIdx * H_SPACING,
          y: layerIdx * V_SPACING,
          node: graphNode,
        });
      }
    }
  }

  private setupInteraction() {
    // Pan
    this.svg.addEventListener("mousedown", (e) => {
      if ((e.target as Element) === this.svg || (e.target as Element).classList.contains("graph-bg")) {
        this.isPanning = true;
        this.panStartX = e.clientX - this.panX;
        this.panStartY = e.clientY - this.panY;
        this.svg.style.cursor = "grabbing";
      }
    });

    window.addEventListener("mousemove", (e) => {
      if (!this.isPanning) return;
      this.panX = e.clientX - this.panStartX;
      this.panY = e.clientY - this.panStartY;
      this.updateTransform();
    });

    window.addEventListener("mouseup", () => {
      this.isPanning = false;
      this.svg.style.cursor = "";
    });

    // Zoom
    this.svg.addEventListener("wheel", (e) => {
      e.preventDefault();
      const rect = this.svg.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const delta = e.deltaY > 0 ? 0.96 : 1.04;
      const newScale = Math.max(0.3, Math.min(3, this.scale * delta));

      // Zoom toward mouse position
      this.panX = mouseX - (mouseX - this.panX) * (newScale / this.scale);
      this.panY = mouseY - (mouseY - this.panY) * (newScale / this.scale);
      this.scale = newScale;

      this.updateTransform();
    }, { passive: false });
  }

  private updateTransform() {
    if (this.viewGroup) {
      this.viewGroup.setAttribute("transform", `translate(${this.panX}, ${this.panY}) scale(${this.scale})`);
    }
  }

  render(visited: Set<string>, selectedId: string | null) {
    this.svg.innerHTML = "";

    // Defs for markers and filters
    const defs = this.createSvgElement("defs");

    // Arrow marker for forward edges
    const marker = this.createSvgElement("marker");
    marker.setAttribute("id", "arrowhead");
    marker.setAttribute("markerWidth", "8");
    marker.setAttribute("markerHeight", "6");
    marker.setAttribute("refX", "8");
    marker.setAttribute("refY", "3");
    marker.setAttribute("orient", "auto");
    const arrowPath = this.createSvgElement("path");
    arrowPath.setAttribute("d", "M 0 0 L 8 3 L 0 6 Z");
    arrowPath.setAttribute("fill", "#334");
    marker.appendChild(arrowPath);
    defs.appendChild(marker);

    // Arrow marker for visited edges
    const markerVisited = marker.cloneNode(true) as SVGElement;
    markerVisited.setAttribute("id", "arrowhead-visited");
    (markerVisited.querySelector("path") as SVGElement).setAttribute("fill", "#667");
    defs.appendChild(markerVisited);

    // Arrow marker for loop edges
    const markerLoop = marker.cloneNode(true) as SVGElement;
    markerLoop.setAttribute("id", "arrowhead-loop");
    (markerLoop.querySelector("path") as SVGElement).setAttribute("fill", "#ff6b6b");
    defs.appendChild(markerLoop);

    // Glow filter for selected node
    const filter = this.createSvgElement("filter");
    filter.setAttribute("id", "glow");
    filter.setAttribute("x", "-50%");
    filter.setAttribute("y", "-50%");
    filter.setAttribute("width", "200%");
    filter.setAttribute("height", "200%");
    const feGaussian = this.createSvgElement("feGaussianBlur");
    feGaussian.setAttribute("stdDeviation", "4");
    feGaussian.setAttribute("result", "coloredBlur");
    filter.appendChild(feGaussian);
    const feMerge = this.createSvgElement("feMerge");
    const feMergeNode1 = this.createSvgElement("feMergeNode");
    feMergeNode1.setAttribute("in", "coloredBlur");
    const feMergeNode2 = this.createSvgElement("feMergeNode");
    feMergeNode2.setAttribute("in", "SourceGraphic");
    feMerge.appendChild(feMergeNode1);
    feMerge.appendChild(feMergeNode2);
    filter.appendChild(feMerge);
    defs.appendChild(filter);

    this.svg.appendChild(defs);

    // Main group for pan/zoom
    this.viewGroup = this.createSvgElement("g") as SVGGElement;
    const svgRect = this.svg.getBoundingClientRect();
    const centerX = svgRect.width / 2;
    const centerY = 60;

    if (this.panX === 0 && this.panY === 0) {
      this.panX = centerX;
      this.panY = centerY;
    }
    this.viewGroup.setAttribute("transform", `translate(${this.panX}, ${this.panY}) scale(${this.scale})`);
    this.svg.appendChild(this.viewGroup);

    // Background rect for pan events
    const bg = this.createSvgElement("rect");
    bg.setAttribute("class", "graph-bg");
    bg.setAttribute("x", "-5000");
    bg.setAttribute("y", "-5000");
    bg.setAttribute("width", "10000");
    bg.setAttribute("height", "10000");
    bg.setAttribute("fill", "transparent");
    this.viewGroup.appendChild(bg);

    // Render pillar regions
    this.renderPillarRegions(this.viewGroup);

    // Render edges (behind nodes)
    for (const edge of this.graph.edges) {
      this.renderEdge(this.viewGroup, edge, visited);
    }

    // Render nodes
    for (const [nodeId, pos] of this.positions) {
      this.renderNode(this.viewGroup, pos, visited.has(nodeId), nodeId === selectedId);
    }
  }

  private renderPillarRegions(parent: SVGGElement) {
    // Group positions by pillar
    const pillarPositions: Record<string, NodePosition[]> = {};
    for (const [_, pos] of this.positions) {
      const pillar = pos.node.pillar;
      if (!pillar) continue;
      if (!pillarPositions[pillar]) pillarPositions[pillar] = [];
      pillarPositions[pillar].push(pos);
    }

    for (const [pillarKey, positions] of Object.entries(pillarPositions)) {
      const pillar = this.graph.pillars[pillarKey];
      if (!pillar) continue;

      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (const p of positions) {
        minX = Math.min(minX, p.x - NODE_WIDTH / 2);
        minY = Math.min(minY, p.y - NODE_HEIGHT / 2);
        maxX = Math.max(maxX, p.x + NODE_WIDTH / 2);
        maxY = Math.max(maxY, p.y + NODE_HEIGHT / 2);
      }

      const pad = 20;
      const rect = this.createSvgElement("rect");
      rect.setAttribute("x", String(minX - pad));
      rect.setAttribute("y", String(minY - pad));
      rect.setAttribute("width", String(maxX - minX + pad * 2));
      rect.setAttribute("height", String(maxY - minY + pad * 2));
      rect.setAttribute("rx", "8");
      rect.setAttribute("fill", pillar.color + "08");
      rect.setAttribute("stroke", pillar.color + "15");
      rect.setAttribute("stroke-width", "1");
      parent.appendChild(rect);

      // Pillar label
      const label = this.createSvgElement("text");
      label.setAttribute("x", String(minX - pad + 8));
      label.setAttribute("y", String(minY - pad + 14));
      label.setAttribute("fill", pillar.color + "66");
      label.setAttribute("font-size", "10");
      label.setAttribute("font-family", "'JetBrains Mono', monospace");
      label.setAttribute("letter-spacing", "0.5");
      label.textContent = pillar.label.toUpperCase();
      parent.appendChild(label);
    }
  }

  private renderEdge(parent: SVGGElement, edge: GraphEdge, visited: Set<string>) {
    const fromPos = this.positions.get(edge.from);
    const toPos = this.positions.get(edge.to);
    if (!fromPos || !toPos) return;

    if (edge.type === "loop") {
      this.renderLoopEdge(parent, fromPos, toPos, edge);
      return;
    }

    const x1 = fromPos.x;
    const y1 = fromPos.y + NODE_HEIGHT / 2;
    const x2 = toPos.x;
    const y2 = toPos.y - NODE_HEIGHT / 2;

    const isVisited = visited.has(edge.from) && visited.has(edge.to);
    const cp = (y2 - y1) * 0.45;

    const path = this.createSvgElement("path");
    path.setAttribute("d", `M ${x1} ${y1} C ${x1} ${y1 + cp}, ${x2} ${y2 - cp}, ${x2} ${y2}`);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", isVisited ? "#445" : "#1a1a2e");
    path.setAttribute("stroke-width", isVisited ? "2" : "1.5");
    path.setAttribute("marker-end", isVisited ? "url(#arrowhead-visited)" : "url(#arrowhead)");
    parent.appendChild(path);
  }

  private renderLoopEdge(parent: SVGGElement, from: NodePosition, to: NodePosition, edge: GraphEdge) {
    // Loop edges curve to the right side
    const x1 = from.x + NODE_WIDTH / 2;
    const y1 = from.y;
    const x2 = to.x + NODE_WIDTH / 2;
    const y2 = to.y;

    // Find the rightmost node position to place the arc outside
    let maxX = 0;
    for (const [_, pos] of this.positions) {
      maxX = Math.max(maxX, pos.x + NODE_WIDTH / 2);
    }
    const arcX = maxX + 60;

    const path = this.createSvgElement("path");
    path.setAttribute("d", `M ${x1} ${y1} C ${arcX} ${y1}, ${arcX} ${y2}, ${x2} ${y2}`);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "#ff6b6b");
    path.setAttribute("stroke-width", "1.5");
    path.setAttribute("stroke-dasharray", "6 4");
    path.setAttribute("marker-end", "url(#arrowhead-loop)");
    parent.appendChild(path);

    // Loop label
    if (edge.label) {
      const midY = (y1 + y2) / 2;
      const label = this.createSvgElement("text");
      label.setAttribute("x", String(arcX + 8));
      label.setAttribute("y", String(midY));
      label.setAttribute("fill", "#ff6b6b88");
      label.setAttribute("font-size", "10");
      label.setAttribute("font-family", "'JetBrains Mono', monospace");
      label.textContent = edge.label;
      parent.appendChild(label);
    }
  }

  private renderNode(parent: SVGGElement, pos: NodePosition, isVisited: boolean, isSelected: boolean) {
    const pillar = pos.node.pillar ? this.graph.pillars[pos.node.pillar] : null;
    const accentColor = pillar?.color || "#8888aa";

    const group = this.createSvgElement("g");
    group.setAttribute("class", "graph-node");
    group.style.cursor = "pointer";

    if (isSelected) {
      group.setAttribute("filter", "url(#glow)");
    }

    const rect = this.createSvgElement("rect");
    rect.setAttribute("x", String(pos.x - NODE_WIDTH / 2));
    rect.setAttribute("y", String(pos.y - NODE_HEIGHT / 2));
    rect.setAttribute("width", String(NODE_WIDTH));
    rect.setAttribute("height", String(NODE_HEIGHT));
    rect.setAttribute("rx", "8");

    if (isSelected) {
      rect.setAttribute("fill", "#151528");
      rect.setAttribute("stroke", accentColor);
      rect.setAttribute("stroke-width", "2");
    } else if (isVisited) {
      rect.setAttribute("fill", "#131326");
      rect.setAttribute("stroke", accentColor + "55");
      rect.setAttribute("stroke-width", "1.5");
    } else {
      rect.setAttribute("fill", "#101020");
      rect.setAttribute("stroke", accentColor + "22");
      rect.setAttribute("stroke-width", "1");
    }

    group.appendChild(rect);

    const text = this.createSvgElement("text");
    text.setAttribute("x", String(pos.x));
    text.setAttribute("y", String(pos.y + 1));
    text.setAttribute("text-anchor", "middle");
    text.setAttribute("dominant-baseline", "middle");
    text.setAttribute("font-family", "'JetBrains Mono', monospace");
    text.setAttribute("font-size", "11");
    text.setAttribute("font-weight", "500");

    if (isSelected) {
      text.setAttribute("fill", accentColor);
    } else if (isVisited) {
      text.setAttribute("fill", "#99a");
    } else {
      text.setAttribute("fill", "#667");
    }

    text.textContent = pos.node.label;
    group.appendChild(text);

    group.addEventListener("click", (e) => {
      e.stopPropagation();
      this.onNodeClick(pos.id);
    });

    // Hover effect
    group.addEventListener("mouseenter", () => {
      rect.setAttribute("fill", isSelected ? "#181830" : "#141428");
    });
    group.addEventListener("mouseleave", () => {
      if (isSelected) {
        rect.setAttribute("fill", "#151528");
      } else if (isVisited) {
        rect.setAttribute("fill", "#131326");
      } else {
        rect.setAttribute("fill", "#101020");
      }
    });

    parent.appendChild(group);
  }

  private createSvgElement(tag: string): SVGElement {
    return document.createElementNS("http://www.w3.org/2000/svg", tag) as SVGElement;
  }
}
