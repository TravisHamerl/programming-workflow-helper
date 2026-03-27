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
  pillar: string | null;
}

export interface GraphEdge {
  from: string;
  to: string;
  type: "forward" | "loop";
  label: string | null;
}

export interface WorkflowGraph {
  meta: GraphMeta;
  pillars: Record<string, Pillar>;
  nodes: GraphNode[];
  layers: string[][];
  edges: GraphEdge[];
}

export interface ParsedDoc {
  title: string;
  node: string;
  primary: boolean;
  order: number;
  tags: string[];
  image?: string;
  filename: string;
  path: string;
  html: string;
  lastModified: string;
}
