# CNC Workflow Navigator

A visual workflow graph with linked Markdown documentation for CNC stone carving programming. Navigate through each stage of the programming process — from job intake to G-code output — with interactive SVG graphs and rich documentation panels.

## Features

- **Interactive SVG Workflow Graph** — Pan, zoom, and click through a layered node graph showing the complete CNC programming workflow
- **Rich Markdown Documentation** — Each workflow node links to one or more Markdown documents with full rendering (tables, code blocks, checklists, blockquotes, images)
- **Live Reload** — Edit `.md` files or `_workflow.yaml` in any editor; changes appear instantly via WebSocket
- **Document Editor** — Create and edit Markdown documents directly in the browser with preview, drag-and-drop image upload, and clipboard paste
- **Obsidian-Compatible** — Supports `![[image.jpg]]` embeds, `![[image.jpg|caption]]` captions, and `[[Wikilinks]]` for cross-node navigation
- **Image Lightbox** — Click any image for a full-screen view with arrow-key navigation between images in the same document
- **Dark Theme** — Purpose-built dark UI with JetBrains Mono, pillar accent colors, and smooth transitions

## Quick Start

```bash
# Install dependencies
npm install

# Build and start with the included sample vault
npm run dev

# Open in browser
# http://localhost:3000
```

## Architecture

```
Programming Workflow Helper/
├── src/
│   ├── server/
│   │   ├── index.ts          # Express server + API routes
│   │   ├── parser.ts         # Custom Markdown-to-HTML renderer
│   │   ├── graphLoader.ts    # YAML workflow graph parser
│   │   ├── assetIndex.ts     # Image filename-to-path index
│   │   ├── watcher.ts        # Chokidar file watcher (300ms debounce)
│   │   └── wsHub.ts          # WebSocket broadcast hub
│   └── client/
│       ├── index.html        # SPA shell
│       ├── styles.css        # Dark theme (~1000 lines)
│       ├── app.ts            # Main controller
│       ├── graph.ts          # SVG graph renderer (pan/zoom)
│       ├── panel.ts          # Detail panel + doc cards
│       ├── editor.ts         # Document create/edit
│       ├── lightbox.ts       # Full-screen image viewer
│       ├── markdown.ts       # Client-side MD renderer (for editor preview)
│       ├── ws.ts             # WebSocket client (auto-reconnect)
│       └── types.ts          # Shared TypeScript interfaces
├── sample-vault/             # 35 .md files + _workflow.yaml + _assets/
├── test.js                   # Integration test suite (71 tests)
└── dist/                     # Built output (gitignored)
```

## Stack

| Component | Technology |
|-----------|-----------|
| Server | Express 5, Node.js |
| Bundler | esbuild |
| File watching | Chokidar 5 |
| Live reload | WebSocket (ws) |
| Markdown | Custom renderer + gray-matter frontmatter |
| Image upload | multer 2 |
| Workflow graph | YAML (js-yaml) |
| Frontend | Vanilla TypeScript SPA |

## How It Works

### The Workflow Graph

The workflow is defined in `_workflow.yaml` as a directed graph with:

- **Nodes** — Each step in the CNC programming process (e.g., "Material Check", "Workholding", "Tool Check")
- **Layers** — Vertical ordering for the graph layout
- **Edges** — Forward connections between steps, plus loop edges for iterative rework
- **Pillars** — Color-coded categories (Orientation, Workholding, Tooling, Cutting Pattern)

### Documentation

Each node links to one or more Markdown files. Files live anywhere in the vault directory and are associated to nodes via YAML frontmatter:

```yaml
---
node: workholding
title: "Vacuum Table Setup"
primary: true
order: 10
tags: [workholding, vacuum, setup]
---

# Vacuum Table Setup

Content here with full Markdown support...
```

- `node` — Links this document to a workflow node by ID
- `primary` — Shown expanded by default in the panel
- `order` — Sort order within the node's document list
- `tags` — For future filtering/search

### Supported Markdown

The custom parser handles:
- Headings (h1-h4), bold, italic, inline code
- Fenced code blocks with language hints
- Ordered and unordered lists, checkbox lists
- Tables with header row
- Blockquotes
- Standard images `![alt](path)` with automatic path resolution
- Obsidian embeds `![[file.jpg]]` and `![[file.jpg|caption]]`
- Wikilinks `[[Node Label]]` for cross-node navigation
- Consecutive images auto-wrapped in gallery layout
- Horizontal rules

## API

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Server health + doc count |
| `/api/graph` | GET | Full workflow graph (nodes, edges, pillars, layers) |
| `/api/docs` | GET | All docs grouped by node ID |
| `/api/docs/:nodeId` | GET | Docs for a specific node |
| `/api/docs/:nodeId/:filename/raw` | GET | Raw Markdown source |
| `/api/docs/:nodeId` | POST | Create new document |
| `/api/docs/:nodeId/:filename` | PUT | Update existing document |
| `/api/upload/:nodeId` | POST | Upload image (multipart/form-data) |
| `/assets/*` | GET | Serve images from `_assets/` |

## Customization

### Creating Your Own Vault

1. Create a directory with a `_workflow.yaml` file defining your graph
2. Add Markdown files with `node` frontmatter linking to graph nodes
3. Place images in `_assets/` subdirectories
4. Run: `npm run dev -- ./path/to/your/vault`

### Workflow YAML Structure

```yaml
meta:
  title: "My CNC Workflow"
  version: "1.0"
  description: "Custom workflow for my shop"

pillars:
  setup:
    label: Setup
    color: "#4ecdc4"
  cutting:
    label: Cutting
    color: "#f7b731"

nodes:
  - id: step_one
    label: "Step One"
    pillar: setup
  - id: step_two
    label: "Step Two"
    pillar: cutting

layers:
  - [step_one]
  - [step_two]

edges:
  - { from: step_one, to: step_two }
  - { from: step_two, to: step_one, type: loop, label: "Rework" }
```

## Development

```bash
# Build server and client
npm run build

# Build and run with sample vault
npm run dev

# Run integration tests (71 tests)
node test.js

# Start with a custom vault
node dist/server.js ./path/to/vault

# Set custom port
PORT=8080 node dist/server.js ./sample-vault
```

## Testing

The integration test suite validates:

- Server health and API responses
- Graph structure (23 nodes, 13 layers, 36 edges, 4 pillars, 4 loop edges)
- Graph integrity (all edges reference valid nodes, all nodes appear in layers)
- Documentation coverage (35+ docs across 23 nodes)
- Document sorting (primary docs first)
- HTML rendering quality (no unresolved placeholders, all element types present)
- Wikilink generation (40+ cross-references)
- Raw Markdown endpoint
- Static file serving
- Error handling (404s, non-image rejection)
- Frontmatter field extraction (tags, order numbers)

```bash
node test.js
# Results: 71 passed, 0 failed, 71 total
```

## License

ISC
