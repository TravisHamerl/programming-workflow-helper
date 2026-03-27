import * as fs from "fs";
import * as path from "path";
import * as http from "http";
import express from "express";
import multer from "multer";
import { loadGraph } from "./graphLoader";
import { buildAssetIndex } from "./assetIndex";
import { parseAllDocs, parseDocument, markdownToHtml } from "./parser";
import { WsHub } from "./wsHub";
import { startWatcher } from "./watcher";

const PORT = parseInt(process.env.PORT || "3000", 10);
const vaultPath = path.resolve(process.argv[2] || "./sample-vault");

if (!fs.existsSync(vaultPath)) {
  console.error(`Vault path does not exist: ${vaultPath}`);
  process.exit(1);
}

console.log(`[server] Vault: ${vaultPath}`);

const app = express();
app.use(express.json());

// --- State ---
let graph = loadGraph(vaultPath);
let assetIndex = buildAssetIndex(vaultPath);
let docs = parseAllDocs(vaultPath, assetIndex);

// --- API Routes ---

app.get("/api/health", (_req, res) => {
  const fileCount = Object.values(docs).reduce((sum, arr) => sum + arr.length, 0);
  res.json({ status: "ok", vault: vaultPath, fileCount });
});

app.get("/api/graph", (_req, res) => {
  res.json(graph);
});

app.get("/api/docs", (_req, res) => {
  res.json(docs);
});

app.get("/api/docs/:nodeId", (req, res) => {
  const nodeId = req.params.nodeId;
  res.json(docs[nodeId] || []);
});

app.get("/api/docs/:nodeId/:filename/raw", (req, res) => {
  const { nodeId, filename } = req.params;
  const nodeDocs = docs[nodeId] || [];
  const doc = nodeDocs.find((d) => d.filename === filename);
  if (!doc) {
    res.status(404).json({ error: "Document not found" });
    return;
  }
  const filePath = path.join(vaultPath, doc.path);
  try {
    const raw = fs.readFileSync(filePath, "utf-8");
    res.type("text/plain").send(raw);
  } catch (err) {
    res.status(500).json({ error: "Failed to read file" });
  }
});

// --- Pillar-to-folder mapping ---
const PILLAR_FOLDERS: Record<string, string> = {
  orientation: "03-orientation",
  workholding: "04-workholding",
  tooling: "05-tooling",
  pattern: "06-cutting-pattern",
};

const NODE_FOLDERS: Record<string, string> = {
  start: "01-intake",
  material_check: "02-material",
  simulate: "07-output",
  program_output: "07-output",
};

function getFolderForNode(nodeId: string): string {
  // Check direct node mapping first
  if (NODE_FOLDERS[nodeId]) return NODE_FOLDERS[nodeId];
  // Check pillar mapping
  const node = graph.nodes.find((n) => n.id === nodeId);
  if (node?.pillar && PILLAR_FOLDERS[node.pillar]) {
    return PILLAR_FOLDERS[node.pillar];
  }
  return "01-intake"; // fallback
}

app.post("/api/docs/:nodeId", (req, res) => {
  const { nodeId } = req.params;
  const { title, filename: requestedFilename, primary, order, tags, body } = req.body;

  if (!title) {
    res.status(400).json({ error: "Title is required" });
    return;
  }

  const filename = requestedFilename ||
    title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + ".md";

  const folder = getFolderForNode(nodeId);
  const folderPath = path.join(vaultPath, folder);
  if (!fs.existsSync(folderPath)) {
    fs.mkdirSync(folderPath, { recursive: true });
  }

  // Build frontmatter
  const fm: Record<string, any> = { node: nodeId, title };
  if (primary) fm.primary = true;
  if (typeof order === "number") fm.order = order;
  if (tags && tags.length > 0) fm.tags = tags;

  const fmLines = ["---"];
  fmLines.push(`node: ${fm.node}`);
  fmLines.push(`title: "${fm.title}"`);
  if (fm.primary) fmLines.push(`primary: true`);
  if (fm.order !== undefined) fmLines.push(`order: ${fm.order}`);
  if (fm.tags) fmLines.push(`tags: [${fm.tags.join(", ")}]`);
  fmLines.push("---");

  const content = fmLines.join("\n") + "\n\n" + (body || "");
  const filePath = path.join(folderPath, filename);

  try {
    fs.writeFileSync(filePath, content, "utf-8");
    // Update in-memory docs immediately (don't wait for watcher)
    const newDoc = parseDocument(filePath, vaultPath, assetIndex);
    if (newDoc) {
      if (!docs[nodeId]) docs[nodeId] = [];
      docs[nodeId].push(newDoc);
      docs[nodeId].sort((a, b) => {
        if (a.primary !== b.primary) return a.primary ? -1 : 1;
        if (a.order !== b.order) return a.order - b.order;
        return a.title.localeCompare(b.title);
      });
    }
    const relPath = path.relative(vaultPath, filePath).replace(/\\/g, "/");
    res.status(201).json({ path: relPath });
  } catch (err) {
    res.status(500).json({ error: "Failed to write file" });
  }
});

app.put("/api/docs/:nodeId/:filename", (req, res) => {
  const { nodeId, filename } = req.params;
  const { title, primary, order, tags, body } = req.body;

  // Find the existing doc to get its path
  const nodeDocs = docs[nodeId] || [];
  const doc = nodeDocs.find((d) => d.filename === filename);
  if (!doc) {
    res.status(404).json({ error: "Document not found" });
    return;
  }

  const filePath = path.join(vaultPath, doc.path);

  const fmLines = ["---"];
  fmLines.push(`node: ${nodeId}`);
  fmLines.push(`title: "${title || doc.title}"`);
  if (primary) fmLines.push(`primary: true`);
  if (typeof order === "number") fmLines.push(`order: ${order}`);
  if (tags && tags.length > 0) fmLines.push(`tags: [${tags.join(", ")}]`);
  fmLines.push("---");

  const content = fmLines.join("\n") + "\n\n" + (body || "");

  try {
    fs.writeFileSync(filePath, content, "utf-8");
    // Update in-memory docs immediately (don't wait for watcher)
    const updatedDoc = parseDocument(filePath, vaultPath, assetIndex);
    if (updatedDoc && docs[nodeId]) {
      const idx = docs[nodeId].findIndex((d) => d.filename === filename);
      if (idx !== -1) {
        docs[nodeId][idx] = updatedDoc;
        docs[nodeId].sort((a, b) => {
          if (a.primary !== b.primary) return a.primary ? -1 : 1;
          if (a.order !== b.order) return a.order - b.order;
          return a.title.localeCompare(b.title);
        });
      }
    }
    const relPath = path.relative(vaultPath, filePath).replace(/\\/g, "/");
    res.json({ path: relPath });
  } catch (err) {
    res.status(500).json({ error: "Failed to write file" });
  }
});

// --- Image upload ---
const upload = multer({
  storage: multer.diskStorage({
    destination: (req, _file, cb) => {
      const nodeId = req.params.nodeId;
      const folder = getFolderForNode(nodeId);
      // Map folder to _assets subdirectory
      const assetSubfolder = Object.entries(PILLAR_FOLDERS).find(([_, f]) => f === folder)?.[0] || "general";
      const destDir = path.join(vaultPath, "_assets", assetSubfolder);
      if (!fs.existsSync(destDir)) {
        fs.mkdirSync(destDir, { recursive: true });
      }
      cb(null, destDir);
    },
    filename: (_req, file, cb) => {
      cb(null, file.originalname);
    },
  }),
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const allowed = [".jpg", ".jpeg", ".png", ".gif", ".svg", ".webp"];
    cb(null, allowed.includes(ext));
  },
});

app.post("/api/upload/:nodeId", upload.single("image"), (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: "No image file provided" });
    return;
  }
  const relPath = path.relative(path.join(vaultPath, "_assets"), req.file.path).replace(/\\/g, "/");
  // Update asset index immediately so the image resolves on next doc parse
  assetIndex.set(req.file.originalname, relPath);
  res.json({ url: `/assets/${relPath}`, filename: req.file.originalname });
});

// --- Static file serving ---

// Serve _assets/ directory
app.use("/assets", express.static(path.join(vaultPath, "_assets")));

// Serve image files from anywhere in vault (Express 5: named wildcard)
app.get("/vault/*relPath", (req, res) => {
  const relPath = Array.isArray(req.params.relPath)
    ? req.params.relPath.join("/")
    : req.params.relPath;
  const filePath = path.join(vaultPath, relPath);
  const ext = path.extname(filePath).toLowerCase();
  const imageExts = [".jpg", ".jpeg", ".png", ".gif", ".svg", ".webp"];
  if (!imageExts.includes(ext)) {
    res.status(403).json({ error: "Only image files are served from /vault/" });
    return;
  }
  if (!fs.existsSync(filePath)) {
    res.status(404).json({ error: "File not found" });
    return;
  }
  res.sendFile(filePath);
});

// Serve client SPA
const clientDir = path.join(__dirname, "client");
// In production the client files are in dist/client, in dev they might be in src/client
const clientPaths = [
  path.join(__dirname, "client"),
  path.join(__dirname, "..", "client"),
  path.resolve("dist/client"),
  path.resolve("src/client"),
];

for (const cp of clientPaths) {
  if (fs.existsSync(cp)) {
    app.use(express.static(cp));
    break;
  }
}

// Fallback: serve index.html for SPA routing (Express 5: named wildcard)
app.get("/*fallback", (req, res) => {
  // Don't serve index.html for API routes
  if (req.path.startsWith("/api/") || req.path.startsWith("/assets/") || req.path.startsWith("/vault/")) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  for (const cp of clientPaths) {
    const indexPath = path.join(cp, "index.html");
    if (fs.existsSync(indexPath)) {
      res.sendFile(indexPath);
      return;
    }
  }
  res.status(404).send("Client not found. Run: npm run build");
});

// --- Start server ---
const server = http.createServer(app);
const wsHub = new WsHub(server);

// Start file watcher
startWatcher(
  vaultPath,
  wsHub,
  () => {
    // Rebuild docs on change
    docs = parseAllDocs(vaultPath, assetIndex);
    console.log("[server] Docs reloaded");
  },
  () => {
    // Reload graph on change
    try {
      graph = loadGraph(vaultPath);
      console.log("[server] Graph reloaded");
    } catch (err) {
      console.error("[server] Failed to reload graph:", err);
    }
  },
  assetIndex
);

server.listen(PORT, () => {
  console.log(`[server] CNC Workflow Navigator running at http://localhost:${PORT}`);
  console.log(`[server] Vault: ${vaultPath}`);
  console.log(`[server] ${Object.values(docs).reduce((s, a) => s + a.length, 0)} docs loaded`);
});
