import * as fs from "fs";
import * as path from "path";
import * as yaml from "js-yaml";

export interface GraphMeta {
  title: string;
  version: string;
  description?: string;
}

export interface Pillar {
  label: string;
  color: string;
}

export interface GraphNode {
  id: string;
  label: string;
  pillar?: string;
}

export interface GraphEdge {
  from: string;
  to: string;
  type: "forward" | "loop";
  label?: string;
}

export interface WorkflowGraph {
  meta: GraphMeta;
  pillars: Record<string, Pillar>;
  nodes: GraphNode[];
  layers: string[][];
  edges: GraphEdge[];
}

export function loadGraph(vaultPath: string): WorkflowGraph {
  const filePath = path.join(vaultPath, "_workflow.yaml");
  const raw = fs.readFileSync(filePath, "utf-8");
  const data = yaml.load(raw) as any;

  const meta: GraphMeta = {
    title: data.meta?.title || "Workflow",
    version: data.meta?.version || "1.0",
    description: data.meta?.description,
  };

  const pillars: Record<string, Pillar> = {};
  if (data.pillars) {
    for (const [key, val] of Object.entries(data.pillars as Record<string, any>)) {
      pillars[key] = { label: val.label || key, color: val.color || "#888" };
    }
  }

  const nodes: GraphNode[] = (data.nodes || []).map((n: any) => ({
    id: n.id,
    label: n.label || n.id,
    pillar: n.pillar || null,
  }));

  const layers: string[][] = (data.layers || []).map((layer: any) =>
    Array.isArray(layer) ? layer : [layer]
  );

  const edges: GraphEdge[] = (data.edges || []).map((e: any) => ({
    from: e.from,
    to: e.to,
    type: e.type || "forward",
    label: e.label || null,
  }));

  return { meta, pillars, nodes, layers, edges };
}
