import * as fs from "fs";
import * as path from "path";

const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".gif", ".svg", ".webp"]);

// Map from filename -> relative path within _assets/
export type AssetIndex = Map<string, string>;

function scanDir(dir: string, basePath: string, index: AssetIndex): void {
  if (!fs.existsSync(dir)) return;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      scanDir(fullPath, basePath, index);
    } else if (IMAGE_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      const relPath = path.relative(basePath, fullPath).replace(/\\/g, "/");
      if (index.has(entry.name)) {
        console.warn(`[assetIndex] Duplicate filename: ${entry.name} (using first match)`);
      } else {
        index.set(entry.name, relPath);
      }
    }
  }
}

export function buildAssetIndex(vaultPath: string): AssetIndex {
  const assetsDir = path.join(vaultPath, "_assets");
  const index: AssetIndex = new Map();
  scanDir(assetsDir, assetsDir, index);
  return index;
}

export function resolveAsset(index: AssetIndex, filename: string): string | null {
  return index.get(filename) || null;
}
