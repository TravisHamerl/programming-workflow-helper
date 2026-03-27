import * as path from "path";
import chokidar from "chokidar";
import { WsHub } from "./wsHub";
import { AssetIndex, buildAssetIndex, resolveAsset } from "./assetIndex";

const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".gif", ".svg", ".webp"]);

export function startWatcher(
  vaultPath: string,
  wsHub: WsHub,
  onDocsChanged: () => void,
  onGraphChanged: () => void,
  assetIndex: AssetIndex
): chokidar.FSWatcher {
  const watcher = chokidar.watch(vaultPath, {
    ignoreInitial: true,
    ignored: [
      /(^|[\/\\])node_modules/,
      /(^|[\/\\])\.git/,
    ],
  });

  let debounceTimer: ReturnType<typeof setTimeout> | null = null;
  let pendingEvents: Set<string> = new Set();

  function flushEvents() {
    const events = new Set(pendingEvents);
    pendingEvents.clear();
    debounceTimer = null;

    let docsChanged = false;
    let graphChanged = false;
    let assetsChanged = false;
    let fullReload = false;
    const changedNodeIds = new Set<string>();

    for (const filePath of events) {
      const basename = path.basename(filePath);
      const ext = path.extname(filePath).toLowerCase();
      const relPath = path.relative(vaultPath, filePath).replace(/\\/g, "/");

      if (basename === "_workflow.yaml") {
        graphChanged = true;
        onGraphChanged();
      } else if (ext === ".md") {
        docsChanged = true;
        fullReload = true;
        onDocsChanged();
      } else if (IMAGE_EXTENSIONS.has(ext) && relPath.startsWith("_assets/")) {
        assetsChanged = true;
        // Rebuild asset index
        const newIndex = buildAssetIndex(vaultPath);
        assetIndex.clear();
        for (const [k, v] of newIndex) {
          assetIndex.set(k, v);
        }
      }
    }

    // When assets change, also rebuild docs so image references resolve correctly
    if (assetsChanged && !docsChanged) {
      onDocsChanged();
    }

    if (fullReload) {
      wsHub.broadcast({ type: "full-reload" });
    } else if (graphChanged) {
      wsHub.broadcast({ type: "graph-changed" });
    } else if (assetsChanged) {
      wsHub.broadcast({ type: "assets-changed" });
      wsHub.broadcast({ type: "full-reload" });
    }
  }

  function scheduleFlush(filePath: string) {
    pendingEvents.add(filePath);
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(flushEvents, 300);
  }

  watcher.on("add", (filePath) => scheduleFlush(filePath as string));
  watcher.on("change", (filePath) => scheduleFlush(filePath as string));
  watcher.on("unlink", (filePath) => scheduleFlush(filePath as string));

  console.log(`[watcher] Watching vault: ${vaultPath}`);
  return watcher;
}
