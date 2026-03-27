// Test: upload image → save doc → verify image renders immediately
// Run: node test-image-save.js

const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");

const PORT = 3998;
let serverProc = null;

function startServer() {
  return new Promise((resolve, reject) => {
    serverProc = spawn(process.execPath, ["dist/server.js", "./sample-vault"], {
      cwd: path.resolve(__dirname),
      env: { ...process.env, PORT: String(PORT) },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let out = "";
    serverProc.stdout.on("data", (d) => {
      out += d.toString();
      if (out.includes("running at")) resolve();
    });
    serverProc.stderr.on("data", (d) => { out += d.toString(); });
    setTimeout(() => reject(new Error("Server timeout:\n" + out)), 10000);
  });
}

function stopServer() {
  if (serverProc) { serverProc.kill(); serverProc = null; }
}

function request(method, urlPath, body, contentType) {
  return new Promise((resolve, reject) => {
    const bodyBuf = body ? Buffer.from(body) : null;
    const opts = {
      hostname: "localhost", port: PORT, path: urlPath, method,
      headers: { ...(contentType ? { "Content-Type": contentType } : {}),
                 ...(bodyBuf ? { "Content-Length": bodyBuf.length } : {}) },
    };
    const req = http.request(opts, (res) => {
      let data = "";
      res.on("data", (c) => (data += c));
      res.on("end", () => resolve({ status: res.statusCode, body: data }));
    });
    req.on("error", reject);
    req.setTimeout(5000, () => { req.destroy(); reject(new Error("timeout")); });
    if (bodyBuf) req.write(bodyBuf);
    req.end();
  });
}

function multipartUpload(urlPath, filename, imageData) {
  const boundary = "----TestBoundary" + Date.now();
  const header = `--${boundary}\r\nContent-Disposition: form-data; name="image"; filename="${filename}"\r\nContent-Type: image/png\r\n\r\n`;
  const footer = `\r\n--${boundary}--\r\n`;
  const body = Buffer.concat([
    Buffer.from(header),
    imageData,
    Buffer.from(footer),
  ]);

  return new Promise((resolve, reject) => {
    const opts = {
      hostname: "localhost", port: PORT, path: urlPath, method: "POST",
      headers: {
        "Content-Type": `multipart/form-data; boundary=${boundary}`,
        "Content-Length": body.length,
      },
    };
    const req = http.request(opts, (res) => {
      let data = "";
      res.on("data", (c) => (data += c));
      res.on("end", () => resolve({ status: res.statusCode, body: data }));
    });
    req.on("error", reject);
    req.setTimeout(5000, () => { req.destroy(); reject(new Error("timeout")); });
    req.write(body);
    req.end();
  });
}

// Minimal valid 1x1 PNG
const TINY_PNG = Buffer.from(
  "89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c489" +
  "0000000a49444154789c6260000000020001e221bc330000000049454e44ae426082",
  "hex"
);

let passed = 0, failed = 0;
function assert(name, condition, detail) {
  if (condition) {
    passed++;
    console.log(`  \x1b[32m✓\x1b[0m ${name}`);
  } else {
    failed++;
    console.log(`  \x1b[31m✗\x1b[0m ${name}${detail ? ": " + detail : ""}`);
  }
}

async function run() {
  console.log("\n\x1b[1mImage Upload + Save Test\x1b[0m\n");

  try {
    await startServer();
    console.log("Server ready.\n");

    // 1. Upload image
    console.log("\x1b[36m[1] Upload image]\x1b[0m");
    const uploadRes = await multipartUpload("/api/upload/start", "test-image.png", TINY_PNG);
    assert("Upload returns 200", uploadRes.status === 200, `got ${uploadRes.status} — ${uploadRes.body}`);
    let uploadData;
    try { uploadData = JSON.parse(uploadRes.body); } catch(e) { uploadData = {}; }
    assert("Upload returns filename", uploadData.filename === "test-image.png", `got: ${JSON.stringify(uploadData)}`);
    assert("Upload returns url", uploadData.url && uploadData.url.includes("test-image.png"), `got: ${uploadData.url}`);
    console.log(`    filename: ${uploadData.filename}, url: ${uploadData.url}`);

    // 2. Get existing docs for 'start' so we can pick an existing one to edit
    const docsRes = await request("GET", "/api/docs/start");
    const startDocs = JSON.parse(docsRes.body);
    assert("Start node has docs", startDocs.length > 0);
    const docToEdit = startDocs[0];
    console.log(`    Editing doc: ${docToEdit.filename}`);

    // 3. Fetch raw content of that doc
    console.log("\n\x1b[36m[2] Save doc with image reference\x1b[0m");
    const rawRes = await request("GET", `/api/docs/start/${docToEdit.filename}/raw`);
    assert("Raw fetch OK", rawRes.status === 200);

    // Parse out the body (after second ---)
    const parts = rawRes.body.split("---");
    const originalBody = parts.length >= 3 ? parts.slice(2).join("---").trim() : rawRes.body;

    // Add image reference to body
    const newBody = originalBody + `\n\n![[test-image.png]]`;

    // 4. Save via PUT
    const putBody = JSON.stringify({
      title: docToEdit.title,
      primary: docToEdit.primary,
      order: docToEdit.order,
      tags: docToEdit.tags,
      body: newBody,
    });
    const putRes = await request("PUT", `/api/docs/start/${docToEdit.filename}`, putBody, "application/json");
    assert("PUT returns 200", putRes.status === 200, `got ${putRes.status} — ${putRes.body}`);

    // 5. Immediately fetch docs back (no delay — this is what the client does)
    console.log("\n\x1b[36m[3] Immediately re-fetch docs (no delay)\x1b[0m");
    const freshDocsRes = await request("GET", "/api/docs/start");
    const freshDocs = JSON.parse(freshDocsRes.body);
    const updatedDoc = freshDocs.find((d) => d.filename === docToEdit.filename);

    assert("Updated doc is present", !!updatedDoc);
    assert("HTML contains img tag", updatedDoc?.html?.includes("<img"), `html snippet: ${updatedDoc?.html?.slice(-200)}`);
    assert("No unresolved %%OBSIMG%% placeholders", !updatedDoc?.html?.includes("%%OBSIMG%%"), `found placeholder in html`);
    assert("No unresolved %%IMG%% placeholders", !updatedDoc?.html?.includes("%%IMG%%"));
    assert("Image src points to /assets/", updatedDoc?.html?.includes("/assets/"), `html: ${updatedDoc?.html?.slice(-300)}`);

    // 6. Verify image is actually served
    console.log("\n\x1b[36m[4] Verify image is served\x1b[0m");
    const imgRes = await request("GET", "/assets/general/test-image.png");
    // Might be in different subfolder depending on upload routing
    const imgResAlt = await request("GET", uploadData.url);
    assert("Image is accessible at upload URL", imgResAlt.status === 200, `got ${imgResAlt.status}`);

  } catch (err) {
    failed++;
    console.log(`\n\x1b[31mERROR:\x1b[0m ${err.message}`);
  } finally {
    // Clean up test image from sample-vault
    try {
      const possiblePaths = [
        "sample-vault/_assets/general/test-image.png",
        "sample-vault/_assets/orientation/test-image.png",
        "sample-vault/_assets/workholding/test-image.png",
      ];
      for (const p of possiblePaths) {
        if (fs.existsSync(path.join(__dirname, p))) {
          fs.unlinkSync(path.join(__dirname, p));
        }
      }
    } catch(e) { /* ignore cleanup errors */ }
    stopServer();
  }

  console.log(`\n\x1b[1mResults: ${passed} passed, ${failed} failed\x1b[0m\n`);
  process.exit(failed > 0 ? 1 : 0);
}

run();
