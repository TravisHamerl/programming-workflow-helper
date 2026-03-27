import * as fs from "fs";
import * as path from "path";
import matter from "gray-matter";
import { AssetIndex, resolveAsset } from "./assetIndex";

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

interface ParserContext {
  vaultPath: string;
  mdFilePath: string;
  assetIndex: AssetIndex;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function resolveImagePath(src: string, ctx: ParserContext): string {
  // Check _assets/ first
  const assetsPath = path.join(ctx.vaultPath, "_assets", src);
  if (fs.existsSync(assetsPath)) {
    return "/assets/" + src.replace(/\\/g, "/");
  }
  // Check relative to .md file
  const mdDir = path.dirname(ctx.mdFilePath);
  const relPath = path.join(mdDir, src);
  if (fs.existsSync(relPath)) {
    const fromVault = path.relative(ctx.vaultPath, relPath).replace(/\\/g, "/");
    return "/vault/" + fromVault;
  }
  // Best guess
  return "/assets/" + src.replace(/\\/g, "/");
}

function renderImageTag(src: string, alt: string, caption: string | null): string {
  if (caption) {
    return `<figure class="md-image"><img src="${escapeHtml(src)}" alt="${escapeHtml(caption)}" loading="lazy"><figcaption>${escapeHtml(caption)}</figcaption></figure>`;
  }
  return `<figure class="md-image"><img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" loading="lazy"></figure>`;
}

function processInline(text: string): string {
  let result = text;

  // Images (standard markdown) - must come before links
  result = result.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, src) => {
    return `%%IMG%%${alt}%%${src}%%IMG%%`;
  });

  // Obsidian image embeds with caption: ![[file.jpg|caption]]
  result = result.replace(/!\[\[([^|\]]+)\|([^\]]+)\]\]/g, (_, file, caption) => {
    return `%%OBSIMG%%${file}%%${caption}%%OBSIMG%%`;
  });

  // Obsidian image embeds: ![[file.jpg]]
  result = result.replace(/!\[\[([^\]]+)\]\]/g, (_, file) => {
    return `%%OBSIMG%%${file}%%%%OBSIMG%%`;
  });

  // Wikilinks: [[Node Label]]
  result = result.replace(/\[\[([^\]]+)\]\]/g, (_, label) => {
    return `<a class="wikilink" data-target="${escapeHtml(label)}">${escapeHtml(label)}</a>`;
  });

  // Standard links: [text](url)
  result = result.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, text, url) => {
    return `<a href="${escapeHtml(url)}">${escapeHtml(text)}</a>`;
  });

  // Bold: **text**
  result = result.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");

  // Italic: _text_ or *text* (single)
  result = result.replace(/(?<!\w)_([^_]+)_(?!\w)/g, "<em>$1</em>");
  result = result.replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, "<em>$1</em>");

  // Inline code: `code`
  result = result.replace(/`([^`]+)`/g, '<code class="md-code-inline">$1</code>');

  return result;
}

export function markdownToHtml(markdown: string, ctx: ParserContext): string {
  const lines = markdown.split("\n");
  const output: string[] = [];
  let i = 0;
  let inCodeBlock = false;
  let codeBlockContent: string[] = [];
  let codeBlockLang = "";
  let inTable = false;
  let tableRows: string[] = [];
  let inList = false;
  let listType: "ul" | "ol" = "ul";
  let listItems: string[] = [];

  function flushList() {
    if (!inList) return;
    const tag = listType;
    output.push(`<${tag} class="md-list">`);
    for (const item of listItems) {
      output.push(item);
    }
    output.push(`</${tag}>`);
    inList = false;
    listItems = [];
  }

  function flushTable() {
    if (!inTable) return;
    output.push('<table class="md-table">');
    for (let r = 0; r < tableRows.length; r++) {
      if (r === 1 && /^[\s|:-]+$/.test(tableRows[r])) continue; // skip separator
      const cells = tableRows[r].split("|").map((c) => c.trim()).filter((c) => c !== "");
      const tag = r === 0 ? "th" : "td";
      output.push("<tr>");
      for (const cell of cells) {
        output.push(`<${tag}>${processInline(cell)}</${tag}>`);
      }
      output.push("</tr>");
    }
    output.push("</table>");
    inTable = false;
    tableRows = [];
  }

  function processImages(html: string): string {
    // Resolve standard markdown images (non-greedy to avoid matching across multiple placeholders)
    html = html.replace(/%%IMG%%(.*?)%%(.*?)%%IMG%%/g, (_, alt, src) => {
      const resolved = resolveImagePath(src, ctx);
      return renderImageTag(resolved, alt, null);
    });

    // Resolve obsidian image embeds (non-greedy)
    html = html.replace(/%%OBSIMG%%(.*?)%%(.*?)%%OBSIMG%%/g, (_, file, caption) => {
      const trimmedFile = file.trim();
      const trimmedCaption = caption.trim() || null;
      // Look up in asset index
      const assetPath = resolveAsset(ctx.assetIndex, trimmedFile);
      const resolved = assetPath ? "/assets/" + assetPath : resolveImagePath(trimmedFile, ctx);
      return renderImageTag(resolved, trimmedCaption || trimmedFile, trimmedCaption);
    });

    return html;
  }

  while (i < lines.length) {
    const line = lines[i];

    // Code blocks
    if (line.trimStart().startsWith("```")) {
      if (inCodeBlock) {
        output.push(`<pre class="md-code-block"><code${codeBlockLang ? ` class="language-${codeBlockLang}"` : ""}>${escapeHtml(codeBlockContent.join("\n"))}</code></pre>`);
        inCodeBlock = false;
        codeBlockContent = [];
        codeBlockLang = "";
        i++;
        continue;
      } else {
        flushList();
        flushTable();
        inCodeBlock = true;
        codeBlockLang = line.trim().slice(3).trim();
        i++;
        continue;
      }
    }

    if (inCodeBlock) {
      codeBlockContent.push(line);
      i++;
      continue;
    }

    // Headings
    const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      flushList();
      flushTable();
      const level = headingMatch[1].length;
      const text = processInline(headingMatch[2]);
      output.push(`<h${level}>${text}</h${level}>`);
      i++;
      continue;
    }

    // Table rows
    if (line.includes("|") && line.trim().startsWith("|")) {
      flushList();
      if (!inTable) {
        inTable = true;
        tableRows = [];
      }
      tableRows.push(line);
      i++;
      continue;
    } else if (inTable) {
      flushTable();
      // Don't increment i, re-process this line
      continue;
    }

    // Blockquote
    if (line.startsWith(">")) {
      flushList();
      flushTable();
      const content = processInline(line.slice(1).trim());
      output.push(`<blockquote class="md-blockquote">${content}</blockquote>`);
      i++;
      continue;
    }

    // Checkbox list: - [ ] or - [x]
    const checkboxMatch = line.match(/^(\s*)[-*]\s+\[([ xX])\]\s+(.+)$/);
    if (checkboxMatch) {
      if (!inList || listType !== "ul") {
        flushList();
        inList = true;
        listType = "ul";
      }
      const checked = checkboxMatch[2].toLowerCase() === "x";
      const text = processInline(checkboxMatch[3]);
      const cls = checked ? "md-checkbox md-checked" : "md-checkbox";
      const icon = checked ? "&#9745;" : "&#9744;";
      listItems.push(`<li class="${cls}">${icon} ${text}</li>`);
      i++;
      continue;
    }

    // Unordered list: - item or * item
    const ulMatch = line.match(/^(\s*)[-*]\s+(.+)$/);
    if (ulMatch) {
      if (!inList || listType !== "ul") {
        flushList();
        inList = true;
        listType = "ul";
      }
      listItems.push(`<li>${processInline(ulMatch[2])}</li>`);
      i++;
      continue;
    }

    // Ordered list: 1. item
    const olMatch = line.match(/^(\s*)\d+\.\s+(.+)$/);
    if (olMatch) {
      if (!inList || listType !== "ol") {
        flushList();
        inList = true;
        listType = "ol";
      }
      listItems.push(`<li>${processInline(olMatch[2])}</li>`);
      i++;
      continue;
    }

    // Horizontal rule
    if (/^---+\s*$/.test(line)) {
      flushList();
      flushTable();
      output.push("<hr>");
      i++;
      continue;
    }

    // Empty line
    if (line.trim() === "") {
      flushList();
      flushTable();
      i++;
      continue;
    }

    // Paragraph
    flushList();
    flushTable();
    const paragraphContent = processInline(line.trim());
    output.push(`<p>${paragraphContent}</p>`);
    i++;
  }

  flushList();
  flushTable();

  // Post-process: resolve all image placeholders
  let html = output.map((line) => processImages(line)).join("\n");

  // Post-process: detect consecutive images and wrap in gallery
  html = wrapImageGalleries(html);

  return html;
}

function wrapImageGalleries(html: string): string {
  // Find consecutive <figure class="md-image"> elements with nothing between them
  const figurePattern = /<figure class="md-image">.*?<\/figure>/gs;
  const parts = html.split("\n");
  const result: string[] = [];
  let galleryBuffer: string[] = [];

  function flushGallery() {
    if (galleryBuffer.length >= 2) {
      const count = galleryBuffer.length <= 3 ? galleryBuffer.length : "grid";
      result.push(`<div class="md-image-gallery md-gallery-${count}">`);
      result.push(...galleryBuffer);
      result.push("</div>");
    } else {
      result.push(...galleryBuffer);
    }
    galleryBuffer = [];
  }

  for (const part of parts) {
    if (part.includes('<figure class="md-image">')) {
      galleryBuffer.push(part);
    } else {
      flushGallery();
      result.push(part);
    }
  }
  flushGallery();

  return result.join("\n");
}

export function parseDocument(filePath: string, vaultPath: string, assetIndex: AssetIndex): ParsedDoc | null {
  try {
    const raw = fs.readFileSync(filePath, "utf-8");
    const { data: frontmatter, content } = matter(raw);

    if (!frontmatter.node || !frontmatter.title) {
      return null;
    }

    const ctx: ParserContext = { vaultPath, mdFilePath: filePath, assetIndex };
    const html = markdownToHtml(content, ctx);
    const relPath = path.relative(vaultPath, filePath).replace(/\\/g, "/");
    const stat = fs.statSync(filePath);

    return {
      title: frontmatter.title,
      node: frontmatter.node,
      primary: frontmatter.primary === true,
      order: typeof frontmatter.order === "number" ? frontmatter.order : 100,
      tags: Array.isArray(frontmatter.tags) ? frontmatter.tags : [],
      image: frontmatter.image || undefined,
      filename: path.basename(filePath),
      path: relPath,
      html,
      lastModified: stat.mtime.toISOString(),
    };
  } catch (err) {
    console.error(`[parser] Error parsing ${filePath}:`, err);
    return null;
  }
}

export function parseAllDocs(vaultPath: string, assetIndex: AssetIndex): Record<string, ParsedDoc[]> {
  const docs: Record<string, ParsedDoc[]> = {};

  function scanDir(dir: string) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name.startsWith("_")) continue;
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        scanDir(fullPath);
      } else if (entry.name.endsWith(".md")) {
        const doc = parseDocument(fullPath, vaultPath, assetIndex);
        if (doc) {
          if (!docs[doc.node]) docs[doc.node] = [];
          docs[doc.node].push(doc);
        }
      }
    }
  }

  scanDir(vaultPath);

  // Sort each node's docs: primary first, then by order, then alphabetically
  for (const nodeId of Object.keys(docs)) {
    docs[nodeId].sort((a, b) => {
      if (a.primary !== b.primary) return a.primary ? -1 : 1;
      if (a.order !== b.order) return a.order - b.order;
      return a.title.localeCompare(b.title);
    });
  }

  return docs;
}
