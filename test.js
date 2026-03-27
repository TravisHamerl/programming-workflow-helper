// Integration test suite for CNC Workflow Navigator
// Run: node test.js

const http = require("http");
const path = require("path");
const { spawn } = require("child_process");

const PORT = 3999;
let serverProc = null;
let passed = 0;
let failed = 0;
const failures = [];

function fetch(urlPath) {
  return new Promise((resolve, reject) => {
    const req = http.get(`http://localhost:${PORT}${urlPath}`, (res) => {
      let body = "";
      res.on("data", (chunk) => (body += chunk));
      res.on("end", () =>
        resolve({ status: res.statusCode, headers: res.headers, body })
      );
    });
    req.on("error", reject);
    req.setTimeout(5000, () => {
      req.destroy();
      reject(new Error("Request timeout"));
    });
  });
}

function fetchJson(urlPath) {
  return fetch(urlPath).then((r) => ({ ...r, json: JSON.parse(r.body) }));
}

function assert(name, condition, detail) {
  if (condition) {
    passed++;
    console.log(`  \x1b[32m✓\x1b[0m ${name}`);
  } else {
    failed++;
    const msg = `${name}${detail ? ": " + detail : ""}`;
    failures.push(msg);
    console.log(`  \x1b[31m✗\x1b[0m ${msg}`);
  }
}

async function startServer() {
  return new Promise((resolve, reject) => {
    serverProc = spawn(
      process.execPath,
      ["dist/server.js", "./sample-vault"],
      {
        cwd: path.resolve(__dirname),
        env: { ...process.env, PORT: String(PORT) },
        stdio: ["ignore", "pipe", "pipe"],
      }
    );

    let output = "";
    serverProc.stdout.on("data", (d) => {
      output += d.toString();
      if (output.includes("running at")) resolve();
    });
    serverProc.stderr.on("data", (d) => {
      output += d.toString();
    });
    serverProc.on("exit", (code) => {
      if (code !== null && code !== 0) reject(new Error("Server exited: " + output));
    });

    setTimeout(() => reject(new Error("Server start timeout:\n" + output)), 10000);
  });
}

function stopServer() {
  if (serverProc) {
    serverProc.kill();
    serverProc = null;
  }
}

async function runTests() {
  console.log("\n\x1b[1mCNC Workflow Navigator — Integration Tests\x1b[0m\n");

  // --- Health ---
  console.log("\x1b[36m[Health]\x1b[0m");
  {
    const r = await fetchJson("/api/health");
    assert("Health endpoint returns 200", r.status === 200);
    assert("Health status is ok", r.json.status === "ok");
    assert("Health fileCount > 0", r.json.fileCount > 0, `got ${r.json.fileCount}`);
  }

  // --- Graph structure ---
  console.log("\n\x1b[36m[Graph]\x1b[0m");
  const graph = (await fetchJson("/api/graph")).json;
  {
    assert("Graph has meta", !!graph.meta);
    assert("Graph title is set", !!graph.meta.title);
    assert("Graph has 23 nodes", graph.nodes.length === 23, `got ${graph.nodes.length}`);
    assert("Graph has 13 layers", graph.layers.length === 13, `got ${graph.layers.length}`);
    assert("Graph has 36 edges", graph.edges.length === 36, `got ${graph.edges.length}`);
    assert("Graph has 4 pillars", Object.keys(graph.pillars).length === 4, `got ${Object.keys(graph.pillars).length}`);

    const loops = graph.edges.filter((e) => e.type === "loop");
    assert("Graph has 4 loop edges", loops.length === 4, `got ${loops.length}`);

    const allNodeIds = new Set(graph.nodes.map((n) => n.id));
    const edgeRefs = new Set();
    graph.edges.forEach((e) => { edgeRefs.add(e.from); edgeRefs.add(e.to); });
    const orphanEdges = [...edgeRefs].filter((id) => !allNodeIds.has(id));
    assert("All edge refs point to valid nodes", orphanEdges.length === 0, `orphans: ${orphanEdges.join(", ")}`);

    // Check all layer items reference valid nodes
    const layerNodes = graph.layers.flat();
    const invalidLayerNodes = layerNodes.filter((id) => !allNodeIds.has(id));
    assert("All layer items are valid nodes", invalidLayerNodes.length === 0, `invalid: ${invalidLayerNodes.join(", ")}`);

    // Each node appears in exactly one layer
    const layerCounts = {};
    layerNodes.forEach((id) => { layerCounts[id] = (layerCounts[id] || 0) + 1; });
    const duplicates = Object.entries(layerCounts).filter(([_, c]) => c > 1);
    assert("No duplicate nodes in layers", duplicates.length === 0, `dups: ${duplicates.map(([id]) => id).join(", ")}`);

    // All nodes are in some layer
    const nodesNotInLayers = graph.nodes.filter((n) => !layerNodes.includes(n.id));
    assert("All nodes appear in layers", nodesNotInLayers.length === 0, `missing: ${nodesNotInLayers.map((n) => n.id).join(", ")}`);
  }

  // --- Docs ---
  console.log("\n\x1b[36m[Docs]\x1b[0m");
  const docs = (await fetchJson("/api/docs")).json;
  {
    const totalDocs = Object.values(docs).reduce((s, a) => s + a.length, 0);
    assert("Total docs >= 35", totalDocs >= 35, `got ${totalDocs}`);

    const coveredNodes = Object.keys(docs);
    assert("Docs cover 23 nodes", coveredNodes.length === 23, `got ${coveredNodes.length}`);

    // Check each node has at least one doc
    for (const node of graph.nodes) {
      const nodeDocs = docs[node.id] || [];
      assert(`Node '${node.id}' has docs`, nodeDocs.length > 0, `0 docs`);
    }

    // Check primary docs exist for most nodes
    const nodesWithPrimary = coveredNodes.filter((nid) =>
      docs[nid].some((d) => d.primary)
    );
    assert("Most nodes have a primary doc", nodesWithPrimary.length >= 15, `${nodesWithPrimary.length} have primary`);
  }

  // --- Doc sorting ---
  console.log("\n\x1b[36m[Doc Sorting]\x1b[0m");
  {
    for (const nodeId of Object.keys(docs)) {
      const nodeDocs = docs[nodeId];
      if (nodeDocs.length < 2) continue;
      // Primary should come first
      if (nodeDocs.some((d) => d.primary)) {
        assert(`${nodeId}: primary doc is first`, nodeDocs[0].primary === true);
      }
    }
  }

  // --- HTML rendering ---
  console.log("\n\x1b[36m[HTML Rendering]\x1b[0m");
  {
    let unresolvedPlaceholders = 0;
    let docsWithHtml = 0;
    for (const nodeId of Object.keys(docs)) {
      for (const doc of docs[nodeId]) {
        if (doc.html && doc.html.length > 0) docsWithHtml++;
        if (doc.html && (doc.html.includes("%%IMG%%") || doc.html.includes("%%OBSIMG%%"))) {
          unresolvedPlaceholders++;
        }
      }
    }
    assert("All docs have rendered HTML", docsWithHtml >= 35, `got ${docsWithHtml}`);
    assert("No unresolved image placeholders", unresolvedPlaceholders === 0, `${unresolvedPlaceholders} unresolved`);

    // Check for common HTML elements
    const allHtml = Object.values(docs).flat().map((d) => d.html).join("");
    assert("HTML contains headings", allHtml.includes("<h2>") || allHtml.includes("<h3>"));
    assert("HTML contains lists", allHtml.includes("<ul") || allHtml.includes("<ol"));
    assert("HTML contains tables", allHtml.includes("<table"));
    assert("HTML contains blockquotes", allHtml.includes("<blockquote"));
    assert("HTML contains bold text", allHtml.includes("<strong>"));
    assert("HTML contains inline code", allHtml.includes("md-code-inline"));
  }

  // --- Wikilinks ---
  console.log("\n\x1b[36m[Wikilinks]\x1b[0m");
  {
    let wikilinks = 0;
    for (const nodeId of Object.keys(docs)) {
      for (const doc of docs[nodeId]) {
        const matches = doc.html.match(/class="wikilink"/g);
        if (matches) wikilinks += matches.length;
      }
    }
    assert("Wikilinks found (>= 40)", wikilinks >= 40, `found ${wikilinks}`);
  }

  // --- Node-specific docs ---
  console.log("\n\x1b[36m[Node API]\x1b[0m");
  {
    const r = await fetchJson("/api/docs/start");
    assert("GET /api/docs/start returns docs", r.json.length > 0);

    const r2 = await fetchJson("/api/docs/nonexistent_node_xyz");
    assert("Unknown node returns empty array", Array.isArray(r2.json) && r2.json.length === 0);
  }

  // --- Raw endpoint ---
  console.log("\n\x1b[36m[Raw Markdown]\x1b[0m");
  {
    const startDocs = docs["start"] || [];
    if (startDocs.length > 0) {
      const filename = startDocs[0].filename;
      const r = await fetch(`/api/docs/start/${filename}/raw`);
      assert("Raw endpoint returns 200", r.status === 200);
      assert("Raw content has frontmatter", r.body.includes("---"));
      assert("Raw content has node field", r.body.includes("node: start"));
    }

    const r404 = await fetch("/api/docs/start/nonexistent.md/raw");
    assert("Raw endpoint 404 for missing file", r404.status === 404);
  }

  // --- Static files ---
  console.log("\n\x1b[36m[Static Files]\x1b[0m");
  {
    const html = await fetch("/");
    assert("Index HTML loads", html.status === 200 && html.body.includes("CNC Workflow Navigator"));

    const css = await fetch("/styles.css");
    assert("CSS loads", css.status === 200 && css.body.includes("--bg:"));

    const js = await fetch("/app.js");
    assert("JavaScript loads", js.status === 200 && js.body.length > 1000);
  }

  // --- 404 handling ---
  console.log("\n\x1b[36m[Error Handling]\x1b[0m");
  {
    const r = await fetch("/api/nonexistent");
    assert("Unknown API route returns 404", r.status === 404);

    const vault = await fetch("/vault/test.txt");
    assert("Non-image vault request is rejected", vault.status === 403);
  }

  // --- Frontmatter fields ---
  console.log("\n\x1b[36m[Frontmatter]\x1b[0m");
  {
    let docsWithTags = 0;
    let docsWithOrder = 0;
    for (const nodeId of Object.keys(docs)) {
      for (const doc of docs[nodeId]) {
        if (doc.tags && doc.tags.length > 0) docsWithTags++;
        if (typeof doc.order === "number") docsWithOrder++;
      }
    }
    assert("Docs have tags", docsWithTags >= 20, `${docsWithTags} with tags`);
    assert("Docs have order numbers", docsWithOrder >= 20, `${docsWithOrder} with order`);
  }
}

async function main() {
  try {
    console.log("Building project...");
    const build = spawn("npm", ["run", "build"], {
      cwd: path.resolve(__dirname),
      shell: true,
      stdio: "pipe",
    });
    await new Promise((resolve, reject) => {
      build.on("exit", (code) => (code === 0 ? resolve() : reject(new Error("Build failed"))));
      build.on("error", reject);
    });

    console.log("Starting server on port " + PORT + "...");
    await startServer();
    console.log("Server ready.\n");

    await runTests();
  } catch (err) {
    console.error("\n\x1b[31mFATAL:\x1b[0m", err.message);
    failed++;
  } finally {
    stopServer();
  }

  // Summary
  console.log("\n\x1b[1m━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\x1b[0m");
  console.log(
    `\x1b[1m Results: ${passed} passed, ${failed} failed, ${passed + failed} total\x1b[0m`
  );
  if (failures.length > 0) {
    console.log("\n\x1b[31mFailures:\x1b[0m");
    failures.forEach((f) => console.log(`  - ${f}`));
  }
  console.log("");
  process.exit(failed > 0 ? 1 : 0);
}

main();
