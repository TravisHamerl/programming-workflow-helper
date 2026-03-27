// Client-side Markdown renderer for editor preview
// Simplified version of the server parser — no filesystem access, no image resolution

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function processInline(text: string): string {
  let result = text;

  // Images (standard markdown)
  result = result.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, src) => {
    return `<figure class="md-image"><img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" loading="lazy"></figure>`;
  });

  // Obsidian embed with caption
  result = result.replace(/!\[\[([^|\]]+)\|([^\]]+)\]\]/g, (_, file, caption) => {
    return `<figure class="md-image"><img src="/assets/${escapeHtml(file)}" alt="${escapeHtml(caption)}" loading="lazy"><figcaption>${escapeHtml(caption)}</figcaption></figure>`;
  });

  // Obsidian embed
  result = result.replace(/!\[\[([^\]]+)\]\]/g, (_, file) => {
    return `<figure class="md-image"><img src="/assets/${escapeHtml(file)}" alt="${escapeHtml(file)}" loading="lazy"></figure>`;
  });

  // Wikilinks
  result = result.replace(/\[\[([^\]]+)\]\]/g, (_, label) => {
    return `<a class="wikilink" data-target="${escapeHtml(label)}">${escapeHtml(label)}</a>`;
  });

  // Standard links
  result = result.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, text, url) => {
    return `<a href="${escapeHtml(url)}">${escapeHtml(text)}</a>`;
  });

  // Bold
  result = result.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");

  // Italic
  result = result.replace(/(?<!\w)_([^_]+)_(?!\w)/g, "<em>$1</em>");
  result = result.replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, "<em>$1</em>");

  // Inline code
  result = result.replace(/`([^`]+)`/g, '<code class="md-code-inline">$1</code>');

  return result;
}

export function renderMarkdownPreview(markdown: string): string {
  const lines = markdown.split("\n");
  const output: string[] = [];
  let inCodeBlock = false;
  let codeContent: string[] = [];
  let codeLang = "";
  let inTable = false;
  let tableRows: string[] = [];
  let inList = false;
  let listType: "ul" | "ol" = "ul";
  let listItems: string[] = [];

  function flushList() {
    if (!inList) return;
    output.push(`<${listType} class="md-list">`);
    output.push(...listItems);
    output.push(`</${listType}>`);
    inList = false;
    listItems = [];
  }

  function flushTable() {
    if (!inTable) return;
    output.push('<table class="md-table">');
    for (let r = 0; r < tableRows.length; r++) {
      if (r === 1 && /^[\s|:-]+$/.test(tableRows[r])) continue;
      const cells = tableRows[r].split("|").map(c => c.trim()).filter(c => c !== "");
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

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.trimStart().startsWith("```")) {
      if (inCodeBlock) {
        output.push(`<pre class="md-code-block"><code>${escapeHtml(codeContent.join("\n"))}</code></pre>`);
        inCodeBlock = false;
        codeContent = [];
        continue;
      } else {
        flushList();
        flushTable();
        inCodeBlock = true;
        codeLang = line.trim().slice(3).trim();
        continue;
      }
    }

    if (inCodeBlock) {
      codeContent.push(line);
      continue;
    }

    const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      flushList();
      flushTable();
      output.push(`<h${headingMatch[1].length}>${processInline(headingMatch[2])}</h${headingMatch[1].length}>`);
      continue;
    }

    if (line.includes("|") && line.trim().startsWith("|")) {
      flushList();
      if (!inTable) { inTable = true; tableRows = []; }
      tableRows.push(line);
      continue;
    } else if (inTable) {
      flushTable();
      i--;
      continue;
    }

    if (line.startsWith(">")) {
      flushList();
      flushTable();
      output.push(`<blockquote class="md-blockquote">${processInline(line.slice(1).trim())}</blockquote>`);
      continue;
    }

    const checkboxMatch = line.match(/^(\s*)[-*]\s+\[([ xX])\]\s+(.+)$/);
    if (checkboxMatch) {
      if (!inList || listType !== "ul") { flushList(); inList = true; listType = "ul"; }
      const checked = checkboxMatch[2].toLowerCase() === "x";
      const cls = checked ? "md-checkbox md-checked" : "md-checkbox";
      const icon = checked ? "&#9745;" : "&#9744;";
      listItems.push(`<li class="${cls}">${icon} ${processInline(checkboxMatch[3])}</li>`);
      continue;
    }

    const ulMatch = line.match(/^(\s*)[-*]\s+(.+)$/);
    if (ulMatch) {
      if (!inList || listType !== "ul") { flushList(); inList = true; listType = "ul"; }
      listItems.push(`<li>${processInline(ulMatch[2])}</li>`);
      continue;
    }

    const olMatch = line.match(/^(\s*)\d+\.\s+(.+)$/);
    if (olMatch) {
      if (!inList || listType !== "ol") { flushList(); inList = true; listType = "ol"; }
      listItems.push(`<li>${processInline(olMatch[2])}</li>`);
      continue;
    }

    // Horizontal rule
    if (/^---+\s*$/.test(line)) {
      flushList();
      flushTable();
      output.push("<hr>");
      continue;
    }

    if (line.trim() === "") {
      flushList();
      flushTable();
      continue;
    }

    flushList();
    flushTable();
    output.push(`<p>${processInline(line.trim())}</p>`);
  }

  flushList();
  flushTable();
  return output.join("\n");
}
